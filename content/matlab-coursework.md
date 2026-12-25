---
title: "Sizing a MATLAB PC from a real assignment"
description: "Use array dimensions and workspace measurements to estimate memory needs before choosing an engineering desktop."
category: "Builds"
series: "Engineering / MATLAB"
date: "2026-12-19"
image: /images/generated/ram.webp
readTime: "2 min read"
build: "engineering-coursework-reference"
---

Ask your instructor for the largest dataset or grid you'll use this term. Knowing the dimensions of the biggest calculation gives you a practical starting point for deciding whether more RAM is worth the cost.

## Count the values you will hold at once

A dense, real double-precision array uses eight bytes per element for the values. Multiply rows by columns by eight for a first estimate. [MathWorks describes the memory cost of different numeric classes](https://www.mathworks.com/help/matlab/matlab_prog/strategies-for-efficient-use-of-memory.html).

| Square array | Values | Approximate storage for the values |
| --- | --- | --- |
| 5,000 × 5,000 | 25 million | 200 MB |
| 10,000 × 10,000 | 100 million | 800 MB |
| 20,000 × 20,000 | 400 million | 3.2 GB |

These are decimal units. Doubling both dimensions quadruples the storage. A large input matrix, an equally sized result and a temporary copy of the same size could together occupy 9.6 GB in the last example. Your solver may allocate more or less.

## Verify the estimate on a lab PC

1. Run a representative assignment with the required toolboxes.
2. Use `whos` after loading the inputs and again after the main calculation. Look at the Bytes and Class columns.
3. Watch the process in the operating system while the calculation runs. Temporary arrays may disappear before the second snapshot.
4. Keep room for MATLAB itself, your browser and the rest of the system.

The [MathWorks workspace reference](https://www.mathworks.com/help/matlab/ref/whos.html) explains why compressed files can occupy more space once loaded. Check your assignment's precision requirements before changing any data types.

## Where a graphics card fits

Find out whether your course actually runs computations on the GPU. If the same desktop must also run CAD, check the exact application version and its graphics requirements separately.

The [Engineering category](/category/engineering/) lists configurations by reported memory. Try a representative solve with a fixed input size and record elapsed time alongside peak memory.
