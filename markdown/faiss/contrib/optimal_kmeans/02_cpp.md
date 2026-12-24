<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/contrib/optimal_kmeans/02_cpp.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 2. C++ 버전(버전 `"C"`)

이 버전은 1장과 같은 계산을 C++로, 단일 스레드로, SIMD 명령어 없이
실행합니다. 다음 장들이 가지치기(3장), AVX-512(4장), 스레드(5장)를
추가하는 바탕입니다. 참조 구현과 같은 테이블을
반환합니다.

```python
cost, assign = optimal_kmeans(xt, k, version="C")
```

## 2.1 코드의 위치

| 파일 | 내용 |
|---|---|
| `faiss/impl/optimal_kmeans/OptimalKMeans.h` | SWIG로 감싼 C++ API(`faiss.OptimalKMeansCost1`, `faiss.optimal_kmeans_combine_block`, …) |
| `faiss/impl/optimal_kmeans/OptimalKMeans.cpp` | 그 구현 |
| `contrib/optimal_kmeans/cpu.py` | CPU 버전의 Python 쪽 |

Python 드라이버(`optimal_kmeans.py`)는 모든 버전에서 같습니다. 1장의 스케줄과
역추적을 실행하고, 버전에는 세 가지, 즉 T1 테이블, 전체 결합, 마지막 결합(행 하나)을
요청합니다. C++ 함수는 `faiss.swig_ptr`을 통해 NumPy 배열을
받습니다. 분할은 항상 `uint64`입니다(n은 최대 40).

## 2.2 C++의 T1

`OptimalKMeansCost1(n, d, x)`는 점의 그람 행렬을 계산합니다. 그런 다음 `entry(S)`는
그룹 하나의 T1을 제공하고 `range(lo, hi, out)`은 테이블의 한 범위를 채우며, 정확히
1.2절의 배정밀도 연산을 사용합니다. 상위 비트를 공유하는 연속된 2<sup>m</sup>개 그룹의
범위(정렬된 조각)에 대해, `range`는 높은 점을 한 번 처리한 다음 낮은 점 m개에 대해
재귀하며, 이때 모든 그룹의 비용은 O(1)입니다. 점 b를 더하면
`sg`가 `G[b, b] + 2 · cross[b]`만큼 커지고, 더 낮은 점의 누적 합 `cross[j]`가
아래로 전달됩니다. 따라서 차원 d와 관계없이 테이블 전체의 비용은 O(2<sup>n</sup>)입니다.

컴파일러가 곱셈과 덧셈을 하나의 융합 곱셈-덧셈(FMA)으로 합쳐서는 안 됩니다. FMA는
두 번이 아니라 한 번 반올림하므로 마지막 비트를 바꾸게 됩니다.
이 때문에 `faiss/CMakeLists.txt`는 `OptimalKMeans.cpp`를 `-ffp-contract=off`로 컴파일합니다
(GCC와 Clang. MSVC는 기본적으로 융합하지 않습니다).

## 2.3 블록

C++ 결합은 한 번에 출력 테이블의 **블록** 하나를 처리합니다. 5장에서는 블록을 사용해
작업을 스레드에 나누며, 여기에서는 테이블 전체가 그냥 블록 하나입니다. C++ API가
이 개념을 중심으로 만들어졌으므로 지금 소개합니다.

가장 낮은 L개의 점이 **블록 점**이고, 나머지 n − L개가 **컨텍스트 점**입니다.
블록은 같은 컨텍스트 점을 가진 2<sup>L</sup>개 그룹의 집합입니다. 블록
`s_hi`는 `z < 2^L`에 대한 그룹 `S = (s_hi << L) | z`, 즉 테이블의 연속된 범위를
담습니다. 예를 들어 n = 10, L = 8이면 그룹 256개짜리 블록이 4개이고, 블록 `s_hi = 0b10`은
점 9는 포함하지만 점 8은 포함하지 않는 그룹을 담습니다.

블록 `s_hi`의 그룹을 나누려면, 먼저 컨텍스트 점이 어디로 갈지 정합니다. A로 가는 점이
`l_hi`를 이루고, 나머지는 `r_hi = s_hi ^ l_hi`입니다. 이런 **쌍** `(l_hi, r_hi)`는 후보가
A와 B의 어떤 슬라이스를 읽을지 결정합니다.

```
L = (l_hi << L) | x,    S ^ L = (r_hi << L) | (z ^ x),    x sub-group of z
```

따라서 쌍 하나는 엔트리 2<sup>L</sup>개짜리 슬라이스 두 개에 대한 1장의 문제 전체입니다.
블록 `0b10`에는 쌍이 2개 있습니다. 점 9가 B로 가는 (0b00, 0b10)과 점 9가 A로
가는 (0b10, 0b00)입니다. 컨텍스트 점이 p개인 블록에는 쌍이 2<sup>p</sup>개 있습니다.

**누적기.** 블록의 결과는 2<sup>L</sup>개의 (비용, 분할) 엔트리로 된 **누적기**에
보관합니다. 호출 한 번은 블록의 모든 쌍의 모든 후보를 사전식 규칙에 따라 누적기에
접어 넣습니다.

```python
def optimal_kmeans_combine_block(n, L, s_hi, A, B, sym, acc_cost, acc_split, params, stats):
    for l_hi in sub-groups of s_hi:
        r_hi = s_hi ^ l_hi
        for z in range(2**L):
            for x in sub-groups of z:
                acc[z] = lexicographic_min(acc[z], (A[(l_hi << L) | x] + B[(r_hi << L) | (z ^ x)],
                                                    (l_hi << L) | x))
```

진입 시점에 누적기에 있던 값도 최솟값 계산에 참여합니다. 그 값은 "아직 없음"
(+inf, 0)이거나 알려진 분할일 수 있습니다. 이후 장에서는 이를 가지치기의 상한으로 사용합니다.
`optimal_kmeans_combine(n, A, B, sym, C, split, params)`는 테이블 전체입니다. 즉 L = n인
블록 하나이며 (+inf, 0)에서 시작합니다. Python에서 `faiss.optimal_kmeans_combine(A, B, sym, params)`는
NumPy 배열을 받아 반환합니다(`C, split`). C++ 함수는
`faiss.optimal_kmeans_combine_c`입니다.

이 장의 코드에서 루프는 정확히 위와 같습니다. z의 부분 그룹 x를 `x = (x - z) & z`로
증가하는 순서로 나열하고, 모든 후보를 평가합니다. 플래그 `sym`
(A와 B가 같은 테이블)은 받지만 아직 사용하지 않습니다.

**마지막 결합**은 `optimal_kmeans_full_set_row(n, A, B, lo, hi, cost, split)`입니다.
`lo ≤ L < hi`에 대한 `(A[L] + B[U ^ L], L)`의 최솟값을 `(cost, split)`에 병합하므로,
행을 청크로 자를 수 있습니다(5장에서는 이를 병렬로 실행합니다). `A`는
`lo`부터 `hi − 1`까지의 엔트리만 담습니다. 마지막 결합이 (1, k − 1)이면 드라이버는
`OptimalKMeansCost1::range`로 T1을 한 번에 한 청크씩 생성하며(`combine_full_set_cost1`), T1은
전체로 저장되지 않습니다.

## 2.4 매개변수와 통계

결합의 매개변수는 SWIG로 감싼 C++ 구조체 `OptimalKMeansCombineParams`입니다.
드라이버가 `optimal_kmeans`의 `options` 딕셔너리를 그 필드에 복사하며
(`cpu.make_params`), 알 수 없는 키는 오류를 발생시킵니다. 이 장에서는 구조체에 아직
필드가 없습니다. 다음 장들이 각각 기본값이 있는 필드를 추가합니다.

`OptimalKMeansStats`는 쌍, 후보(전체와 평가된 것), 변경된 누적기 엔트리의
수를 셉니다. `return_what="...,stats"`를 사용하면 `stats["combinations"]`에
(결합마다 딕셔너리 하나로) 반환됩니다.

## 2.5 속도

H100 노드의 CPU 코어 하나(Sapphire Rapids), d = 8인 무작위 점, k = 4(스케줄
(1, 1), (2, 2): 전체 결합 두 번과 마지막 행):

| n | `"py"` | `"C"` | 후보당 `"C"` |
|---|---|---|---|
| 16 | 0.44 s | 0.06 s | 1.44 ns |
| 18 | 3.6 s | 0.55 s | 1.41 ns |
| 20 | – | 5.0 s | 1.44 ns |

시간은 3<sup>n</sup>에 정확히 비례합니다. 모든 후보를 평가하므로 n = 24이면
결합 한 번에 약 7분이 걸립니다. 3장에서는 대부분의 후보를 피하고, 이 루프를
더 빠른 밀집 평가로 대체합니다(3.7절). `"C"`도 이를 사용합니다.

## 2.6 테스트

`tests/test_optimal_kmeans.py`의 `TestCpp` 클래스로, 정확히 비교합니다.

* C++의 T1을 NumPy와 대조합니다(n = 1 … 14). 정렬되지 않은 범위와 단일 엔트리도 포함합니다.
* 여러 L(1, 3, n − 2, n − 1, n)에 대해 블록 단위로 조립한 블록 결합을, 정확한 동점,
    부호 있는 0, 음수 값이 있는 테이블에서 `sym`이 있을 때와 없을 때 모두
    `reference.combine`과 대조합니다.
* 실제 분할로 시작하는 누적기와 최적값보다 낮은 값(이 값이 이겨야 함)으로
    시작하는 누적기를, 임의의 분할로 테스트합니다.
* 청크로 계산한 마지막 행.
* `optimal_kmeans(version="C")`의 비용과 할당을 `"py"`와 대조합니다. 중복된
    점(정확한 동점, 0 미만으로 반올림되는 T1 값)도 포함합니다.
