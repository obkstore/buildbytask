import csv
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
NEXT = ROOT / 'data' / 'catalog-next'
INDEX = {row['id']: row for row in json.loads((ROOT / 'src/generated/catalog-index.json').read_text(encoding='utf-8'))}
SOURCE = json.loads((ROOT / 'src/generated/productSpecs.json').read_text(encoding='utf-8'))
MANIFEST = json.loads((NEXT / 'MANIFEST.json').read_text(encoding='utf-8'))
CATEGORY_COLUMNS = MANIFEST['category_columns']
PUBLIC = set(json.loads(subprocess.run(
    ['node', '--input-type=module', '-e', "import {getPublicCatalog} from './lib/catalog.js'; console.log(JSON.stringify(getPublicCatalog().parts.map(p=>p.id)))"],
    cwd=ROOT, check=True, capture_output=True).stdout.decode('utf-8').strip()))

MAP = {
    'CPU': {'Cores':'cores','Threads':'threads','Base clock':'base_ghz','Max boost':'boost_ghz','Socket':'socket','Default TDP':'tdp_w','Processor base power':'tdp_w','Integrated graphics':'igpu','L3 cache':'cache_mb','Memory':'ram_type'},
    'GPU': {'Chip':'chip','Memory':'vram_gb','Memory bus':'bus_bits','Boost clock':'boost_mhz','Graphics power':'wattage','Typical board power':'wattage','Suggested system PSU':'recommended_psu_w','Length':'length_mm','Power connectors':'power_connectors','VRAM type':'vram_type'},
    'Motherboard': {'Socket':'socket','Chipset':'chipset','Board size':'form_factor','Memory type':'ram_type','Memory slots':'ram_slots','Maximum memory':'max_ram_gb','M.2 storage':'m2_slots','M.2 slots':'m2_slots','Wi-Fi':'wifi','Wi-Fi support':'wifi','Selected sockets':'selected_sockets'},
    'RAM': {'Capacity':'capacity_gb','Generation':'ram_type','Kit':'kit','Speed':'speed_mts','Reported rate':'speed_mts','CAS latency':'cas_latency','Reported timings':'cas_latency','Format':'form_factor'},
    'SSD': {'Capacity':'capacity_gb','Storage':'type','Interface':'interface','Format':'form_factor','Read':'read_mbps','Write':'write_mbps','Type':'type'},
    'PSU': {'Output':'wattage','Wattage':'wattage','Efficiency':'efficiency_rating','Efficiency rating':'efficiency_rating','Modular':'modular','Cables':'modular','Format':'form_factor','Standard':'psu_format'},
    'Case': {'Board size':'form_factor_support','Motherboards':'form_factor_support','GPU clearance':'max_gpu_length_mm','Cooler height':'cooler_height_mm','PSU format':'psu_format','Fans':'fans_included','Fans included':'fans_included'},
    'Cooler': {'Height':'height_mm','Selected sockets':'socket_support','TDP rating':'tdp_rating_w','TDP':'tdp_rating_w','Radiator':'radiator_mm','Fans':'fans_included','Fans included':'fans_included','Design':'type','Type':'type'},
    'Monitor': {'Size':'size_in','Display size':'size_in','Resolution':'resolution','Refresh':'refresh_hz','Panel':'panel','Response':'response_ms','Inputs':'inputs'},
    'Laptop': {'Processor':'cpu','CPU':'cpu','Graphics':'gpu','GPU':'gpu','Memory':'ram_text','Storage':'storage_text','Display':'display_text','Refresh':'refresh_hz','Panel':'panel','Battery':'battery_wh','Weight':'weight_kg','Ports':'ports','Operating system':'os','OS':'os'},
    'Peripherals': {'Type':'type','Connection':'connection','Includes':'includes'},
    'External storage': {'Capacity':'capacity_gb','Interface':'interface','Format':'form_factor','Type':'type'},
    'Tools': {'Drive':'type','Contents':'contents'},
}
NUMERIC = {'cores','threads','base_ghz','boost_ghz','tdp_w','cache_mb','vram_gb','bus_bits','boost_mhz','length_mm','recommended_psu_w','ram_slots','max_ram_gb','m2_slots','capacity_gb','speed_mts','read_mbps','write_mbps','wattage','max_gpu_length_mm','fans_included','cooler_height_mm','radiator_mm','tdp_rating_w','height_mm','size_in','refresh_hz','response_ms','ram_gb','storage_gb','display_in','battery_wh','weight_kg'}

def number(value, storage=False):
    text = str(value or '').replace(',', '').strip()
    match = re.match(r'^[-+]?\d+(?:\.\d+)?', text)
    if not match:
        return ''
    number_value = float(match.group())
    tail = text[match.end():].lstrip().lower()
    if storage and tail.startswith('tb'):
        number_value *= 1024
    return str(int(number_value)) if number_value.is_integer() else format(number_value, 'g')

def normalize(category, raw):
    fields = {}
    extra = {}
    for key, value in raw.items():
        if value in (None, ''):
            continue
        if category == 'GPU' and key == 'Memory':
            match = re.match(r'^\s*([0-9]+(?:\.\d+)?)\s*GB\s*(.*)$', str(value), re.I)
            if match:
                fields['vram_gb'] = number(match.group(1))
                if match.group(2).strip():
                    fields['vram_type'] = match.group(2).strip()
            else:
                extra['vram_gb_text'] = value
            continue
        if category == 'Motherboard' and key == 'Memory slots':
            match = re.match(r'^\s*([0-9]+)\s*[×x]\s*(.*)$', str(value), re.I)
            if match:
                fields['ram_slots'] = number(match.group(1))
                if match.group(2).strip():
                    fields['ram_type'] = match.group(2).strip()
            else:
                parsed = number(value)
                if parsed:
                    fields['ram_slots'] = parsed
                else:
                    extra['ram_slots_text'] = value
            continue
        column = MAP[category].get(key)
        if column is None:
            extra[key] = value
            continue
        if category == 'Laptop' and key in {'Memory','Storage','Display'}:
            fields[column] = value
            if key == 'Memory': fields['ram_gb'] = number(value)
            elif key == 'Storage': fields['storage_gb'] = number(value, True)
            else: fields['display_in'] = number(value)
        elif column in NUMERIC:
            parsed = number(value, column in {'capacity_gb','storage_gb'})
            if parsed:
                fields[column] = parsed
            else:
                extra[column + '_text'] = value
        else:
            fields[column] = value
    fields.update(extra)
    return {key: value for key, value in fields.items() if value not in ('', None)}

expected = {}
for product_id, product in INDEX.items():
    detail = SOURCE[product_id]
    publication = detail.get('publication') or ('public' if product_id in PUBLIC else 'hold')
    expected[product_id] = {
        'specs': normalize(product['type'], detail.get('specs') or {}),
        'use': detail.get('use', ''),
        'check': detail.get('check', ''),
        'kind': detail.get('kind', ''),
        'publication': publication,
    }

actual = {}
for path in NEXT.glob('*.csv'):
    with path.open(encoding='utf-8-sig', newline='') as handle:
        for row in csv.DictReader(handle):
            specs = {key: row[key] for key in CATEGORY_COLUMNS[row['category']] if row.get(key, '') != ''}
            if row.get('specs_extra_json'):
                specs.update(json.loads(row['specs_extra_json']))
            actual[row['id']] = {
                'specs': specs,
                'use': row['use'],
                'check': row['check'],
                'kind': row['kind'],
                'publication': row['publication'],
            }

# Category CSVs may carry extra compatibility metadata that was not present in
# the original JSON specification object. The round trip contract compares the
# original spec keys and values, while leaving those additive columns available
# to the catalog validator and future generators.
for product_id, record in actual.items():
    original_keys = set(expected.get(product_id, {}).get('specs', {}))
    record['specs'] = {key: value for key, value in record['specs'].items() if key in original_keys}

differences = [product_id for product_id in expected if expected[product_id] != actual.get(product_id)]
print(f'records_compared={len(expected)} records_read={len(actual)} differences={len(differences)}')
if differences:
    print('first_differences=' + ','.join(differences[:10]))
    raise SystemExit(1)
MANIFEST['round_trip'] = 'passed'
(NEXT / 'MANIFEST.json').write_text(json.dumps(MANIFEST, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
