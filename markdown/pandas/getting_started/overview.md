<!-- 원문: https://pandas.pydata.org/docs/getting_started/overview.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 패키지 개요

pandas는 “관계형” 또는 “레이블이 있는” 데이터를 쉽고 직관적으로 다룰 수 있도록 설계된, 빠르고 유연하며 표현력이 뛰어난 자료 구조를 제공하는 [Python](https://www.python.org) 패키지입니다. Python에서 실용적인 **현실 세계** 데이터 분석을 하기 위한 기본적인 고수준 구성 요소가 되는 것을 목표로 합니다. 나아가 **모든 언어를 통틀어 가장 강력하고 유연한 오픈 소스 데이터 분석/조작 도구**가 되고자 합니다. 이미 이 목표를 향해 순조롭게 나아가고 있습니다.

pandas는 다음과 같은 다양한 종류의 데이터에 적합합니다.

> - SQL 테이블이나 Excel 스프레드시트처럼 열마다 타입이 다른 표 형식 데이터
> - 순서가 있거나 없는(반드시 고정 빈도일 필요는 없는) 시계열 데이터
> - 행과 열에 레이블이 있는 임의의 행렬 데이터(동종 타입이든 이종 타입이든)
> - 그 밖의 모든 형태의 관측/통계 데이터셋. pandas 자료 구조에 넣기 위해 데이터에 레이블이 있을 필요는 전혀 없습니다

pandas의 두 가지 주요 자료 구조인 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")(1차원)와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")(2차원)은 금융, 통계, 사회 과학, 여러 공학 분야의 일반적인 사용 사례를 대부분 처리합니다. R 사용자에게 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 R의 `data.frame`이 제공하는 모든 것과 그 이상을 제공합니다. pandas는 [NumPy](https://numpy.org) 위에 만들어졌으며, 다른 많은 서드 파티 라이브러리와 함께 과학 계산 환경에 잘 통합되도록 만들어졌습니다.

pandas가 잘하는 일 몇 가지를 들면 다음과 같습니다.

> - 부동소수점 데이터와 부동소수점이 아닌 데이터 모두에서 **결측 데이터**(NaN으로 표시)를 쉽게 처리
> - 크기 가변성: DataFrame과 고차원 객체에 열을 **삽입하고 삭제**할 수 있음
> - 자동 및 명시적 **데이터 정렬**: 객체를 레이블 집합에 명시적으로 정렬할 수도 있고, 사용자가 레이블을 무시하고 `Series`, `DataFrame` 등이 계산할 때 데이터를 자동으로 정렬하게 할 수도 있음
> - 데이터를 집계하고 변환하기 위해 데이터셋에 분할-적용-결합 연산을 수행하는 강력하고 유연한 **group by** 기능
> - 다른 Python 및 NumPy 자료 구조에 있는, 길이가 들쭉날쭉하고 인덱스가 다른 데이터를 DataFrame 객체로 **쉽게 변환**
> - 큰 데이터셋의 지능적인 레이블 기반 **슬라이싱**, **팬시 인덱싱**, **부분 선택**
> - 직관적인 데이터셋 **병합**과 **조인**
> - 데이터셋의 유연한 **재구성**과 피벗
> - 축의 **계층적** 레이블링(눈금마다 여러 레이블을 가질 수 있음)
> - **플랫 파일**(CSV 및 구분자로 나뉜 파일), Excel 파일, 데이터베이스에서 데이터를 불러오고, 초고속 **HDF5 형식**으로 데이터를 저장하거나 불러오는 견고한 입출력 도구
> - **시계열** 전용 기능: 날짜 범위 생성과 빈도 변환, 이동 윈도우 통계, 날짜 이동과 지연

이러한 원칙 중 많은 것이 다른 언어나 과학 연구 환경을 사용하면서 자주 겪는 단점을 해결하기 위한 것입니다. 데이터 과학자에게 데이터 작업은 보통 여러 단계로 나뉩니다. 데이터를 가공하고 정제하고, 분석하고 모델링한 다음, 분석 결과를 플롯이나 표로 나타내기에 알맞은 형태로 정리합니다. pandas는 이 모든 작업에 이상적인 도구입니다.

그 밖의 참고 사항

> - pandas는 **빠릅니다**. 저수준 알고리즘의 많은 부분을 [Cython](https://cython.org) 코드로 세심하게 조정했습니다. 다만 다른 모든 것과 마찬가지로 일반화하면 보통 성능이 희생됩니다. 따라서 애플리케이션에서 한 가지 기능에 집중한다면 더 빠른 전용 도구를 만들 수도 있습니다.
> - pandas는 [statsmodels](https://www.statsmodels.org/)의 의존성이며, 따라서 Python 통계 계산 생태계의 중요한 부분입니다.
> - pandas는 금융 애플리케이션의 프로덕션 환경에서 폭넓게 사용되어 왔습니다.

## 자료 구조

| 차원 | 이름 | 설명 |
| --- | --- | --- |
| 1 | Series | 레이블이 있는 동종 타입의 1차원 배열 |
| 2 | DataFrame | 레이블이 있고 크기를 바꿀 수 있는 일반적인 2차원 표 구조. 열마다 타입이 다를 수 있음 |

### 자료 구조가 왜 하나보다 많을까요?

pandas 자료 구조는 더 낮은 차원의 데이터를 담는 유연한 컨테이너로 생각하는 것이 가장 좋습니다. 예를 들어 DataFrame은 Series의 컨테이너이고, Series는 스칼라의 컨테이너입니다. 이러한 컨테이너에 딕셔너리처럼 객체를 삽입하고 제거할 수 있기를 바랍니다.

또한 일반적인 API 함수가 시계열과 횡단면 데이터셋의 전형적인 방향을 고려해 합리적인 기본 동작을 갖기를 바랍니다. N차원 배열(ndarray)로 2차원과 3차원 데이터를 저장하면 함수를 작성할 때 데이터셋의 방향을 고려해야 하는 부담이 사용자에게 지워집니다. 축은 (성능 때문에 C 또는 Fortran 연속성이 중요한 경우를 제외하면) 대체로 동등하게 여겨집니다. pandas에서는 축이 데이터에 더 많은 의미를 부여하도록 의도되어 있습니다. 즉, 특정 데이터셋에는 데이터의 방향을 정하는 “올바른” 방법이 있을 가능성이 높습니다. 따라서 목표는 이후의 함수에서 데이터 변환을 코드로 작성하는 데 드는 정신적 노력을 줄이는 것입니다.

예를 들어 표 형식 데이터(DataFrame)에서는 축 0과 축 1보다 **인덱스**(행)와 **열**로 생각하는 편이 의미상 더 도움이 됩니다. 따라서 DataFrame의 열을 반복하면 코드가 더 읽기 쉬워집니다.

```python
for col in df.columns:
    series = df[col]
    # do something with series
```

## 데이터의 가변성과 복사

모든 pandas 자료 구조는 값을 바꿀 수 있지만(담고 있는 값을 변경할 수 있음) 크기를 항상 바꿀 수 있는 것은 아닙니다. Series의 길이는 바꿀 수 없지만, 예를 들어 DataFrame에는 열을 삽입할 수 있습니다. 그러나 대다수의 메서드는 새 객체를 만들고 입력 데이터는 건드리지 않습니다. 일반적으로 우리는 합리적인 경우 **불변성을 선호**합니다.

## 지원 받기

pandas에 관한 문제와 아이디어가 있을 때 가장 먼저 찾을 곳은 [GitHub 이슈 트래커](https://github.com/pandas-dev/pandas/issues)입니다. 일반적인 질문이 있다면 pandas 커뮤니티 전문가들이 [Stack Overflow](https://stackoverflow.com/questions/tagged/pandas)에서 답해 줄 수 있습니다.

## 커뮤니티

오늘날 pandas는 귀중한 시간과 에너지를 들여 오픈 소스 pandas를 가능하게 하는 전 세계의 뜻을 같이하는 사람들의 커뮤니티가 활발히 지원합니다. [모든 기여자](https://github.com/pandas-dev/pandas/graphs/contributors)에게 감사드립니다.

기여하는 데 관심이 있다면 [기여 안내서](https://pandas.pydata.org/docs/development/contributing.html#contributing)를 방문하세요.

pandas는 [NumFOCUS](https://numfocus.org/sponsored-projects) 후원 프로젝트입니다. 이는 pandas가 세계적 수준의 오픈 소스 프로젝트로 성공적으로 개발되도록 돕고, 프로젝트에 [기부](https://opencollective.com/pandas)할 수 있게 합니다.

## 프로젝트 거버넌스

pandas 프로젝트가 2008년에 시작된 이래 비공식적으로 사용해 온 거버넌스 절차는 [프로젝트 거버넌스 문서](https://github.com/pandas-dev/pandas/blob/main/web/pandas/about/governance.md)에 공식화되어 있습니다. 이 문서는 의사 결정이 이루어지는 방식과 커뮤니티의 여러 구성 요소가 상호 작용하는 방식을 명확히 하며, 오픈 소스 협업 개발과 영리 또는 비영리 단체가 자금을 지원할 수 있는 작업의 관계도 다룹니다.

Wes McKinney는 자비로운 종신 독재자(BDFL)입니다.

## 개발 팀

핵심 팀 구성원 목록과 더 자세한 정보는 [pandas 웹사이트](https://pandas.pydata.org/about/team.html)에서 볼 수 있습니다.

## 기관 파트너

현재 기관 파트너에 관한 정보는 [pandas 웹사이트 페이지](https://pandas.pydata.org/about/sponsors.html)에서 볼 수 있습니다.

## 라이선스

```text
BSD 3-Clause License

Copyright (c) 2008-2011, AQR Capital Management, LLC, Lambda Foundry, Inc. and PyData Development Team
All rights reserved.

Copyright (c) 2011-2026, Open source contributors.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```
