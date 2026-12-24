<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.polyutils.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Polyutils

다항식 모듈을 위한 유틸리티 클래스와 함수입니다.

이 모듈은 오류 및 경고 객체, 다항식 기본 클래스, 그리고 *polynomial*과 *chebyshev* 모듈 모두에서 사용하는 일부 루틴을 제공합니다.

## 함수

|  |  |
| --- | --- |
| [`as_series`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polyutils.as_series.html)(alist[, trim]) | 인수를 1차원 배열의 리스트로 반환합니다. |
| [`trimseq`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polyutils.trimseq.html)(seq) | 작은 Poly 급수 계수를 제거합니다. |
| [`trimcoef`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polyutils.trimcoef.html)(c[, tol]) | 다항식에서 "작은" "뒤쪽" 계수를 제거합니다. |
| [`getdomain`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polyutils.getdomain.html)(x) | 주어진 가로 좌표에 적합한 정의역을 반환합니다. |
| [`mapdomain`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polyutils.mapdomain.html)(x, old, new) | 입력 점에 선형 매핑을 적용합니다. |
| [`mapparms`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polyutils.mapparms.html)(old, new) | 정의역 간 선형 매핑의 매개변수입니다. |
