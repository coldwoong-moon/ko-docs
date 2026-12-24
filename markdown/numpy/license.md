<!-- 원문: https://numpy.org/doc/stable/license.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy 라이선스

NumPy의 소스 코드와 문서에는 [BSD 3-Clause 라이선스](https://opensource.org/license/bsd-3-clause)(SPDX 식별자 `BSD-3-Clause`)가 적용됩니다. 이는 허용적 라이선스입니다. 저작권 표시, 조건 목록, 아래의 면책 조항을 유지하는 한 상업적 이용을 포함한 어떤 목적으로든 NumPy를 소스 또는 바이너리 형태로 사용, 수정, 재배포할 수 있습니다.

라이선스 전문은 이 페이지 아래쪽에 실려 있으며, [NumPy 저장소](https://github.com/numpy/numpy/blob/main/LICENSE.txt)의 `LICENSE.txt` 파일로도 볼 수 있습니다.

## 포함된 서드 파티 구성 요소

NumPy 소스 트리에는 다른 프로젝트가 유지 관리하며 자체 라이선스가 있는 소수의 서드 파티 구성 요소가 포함되어 있습니다. 이들은 모두 BSD-3-Clause와 호환되는 허용적 라이선스입니다. MIT, 0BSD, CC0-1.0, 그리고 Google Highway의 Apache-2.0 / BSD-3-Clause 이중 라이선스가 포함됩니다. 포함된 각 구성 요소의 라이선스 파일은 저장소에서 해당 소스와 함께 보관되며, 전체 목록은 [pyproject.toml](https://github.com/numpy/numpy/blob/main/pyproject.toml)의 `license-files`에 기록되어 있습니다. 이 파일들은 조건이 코드와 함께 전달되도록 NumPy와 함께 설치됩니다.

## PyPI의 바이너리 휠

NumPy가 [PyPI](https://pypi.org/project/numpy/)에 게시하는 미리 빌드된 휠은 NumPy가 런타임에 의존하는 컴파일된 라이브러리를 함께 묶어 제공하므로 설치하기 편리합니다. 이렇게 묶인 라이브러리에는 NumPy의 BSD-3-Clause 라이선스가 적용되지 **않습니다**. 각각 자체 조건이 있으며, 그 조건은 휠에 포함되어 있습니다.

- `libopenblas` (OpenBLAS): `BSD-3-Clause AND BSD-3-Clause-Attribution`
- `libgfortran`(GNU Fortran 런타임): `GPL-3.0-with-GCC-exception`

이 라이브러리 중 정확히 어떤 것이 묶여 있는지는 플랫폼에 따라 다릅니다. 현재 목록은 [pyproject.toml](https://github.com/numpy/numpy/blob/main/pyproject.toml)의 라이선스 주석을 참고하세요.

실제로 GCC 런타임 예외와 LGPL은 이 라이브러리를 BSD 라이선스 프로그램에 링크하는 것을 허용하며, 그래서 NumPy가 이를 제공할 수 있습니다. 재배포하는 모든 바이너리가 BSD 라이선스여야 하는 사용 사례라면, 자체 BLAS/LAPACK 설치에 맞춰 NumPy를 소스에서 빌드하거나([소스에서 빌드](building/index.md#building-from-source) 참고), 이 라이브러리들을 별도 패키지로 제공하는 conda-forge 같은 배포 채널에서 NumPy를 설치하여 묶인 라이브러리를 완전히 피할 수 있습니다.

## 라이선스 전문

```python
Copyright (c) 2005-2025, NumPy Developers.
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

    * Redistributions of source code must retain the above copyright
       notice, this list of conditions and the following disclaimer.

    * Redistributions in binary form must reproduce the above
       copyright notice, this list of conditions and the following
       disclaimer in the documentation and/or other materials provided
       with the distribution.

    * Neither the name of the NumPy Developers nor the names of any
       contributors may be used to endorse or promote products derived
       from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```
