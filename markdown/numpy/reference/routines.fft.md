<!-- 원문: https://numpy.org/doc/stable/reference/routines.fft.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 이산 푸리에 변환

SciPy 모듈 `scipy.fft`는 기본적인 루틴만 포함하는 [`numpy.fft`](#module-numpy.fft "numpy.fft")보다 더 포괄적인 상위 집합입니다.

## 표준 FFT

|  |  |
| --- | --- |
| [`fft`](generated/numpy.fft.fft.md#numpy.fft.fft "numpy.fft.fft")(a[, n, axis, norm, out]) | 1차원 이산 푸리에 변환을 계산합니다. |
| [`ifft`](generated/numpy.fft.ifft.md#numpy.fft.ifft "numpy.fft.ifft")(a[, n, axis, norm, out]) | 1차원 역 이산 푸리에 변환을 계산합니다. |
| [`fft2`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.fft2.html)(a[, s, axes, norm, out]) | 2차원 이산 푸리에 변환을 계산합니다. |
| [`ifft2`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.ifft2.html)(a[, s, axes, norm, out]) | 2차원 역 이산 푸리에 변환을 계산합니다. |
| [`fftn`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.fftn.html)(a[, s, axes, norm, out]) | N차원 이산 푸리에 변환을 계산합니다. |
| [`ifftn`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.ifftn.html)(a[, s, axes, norm, out]) | N차원 역 이산 푸리에 변환을 계산합니다. |

## 실수 FFT

|  |  |
| --- | --- |
| [`rfft`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.rfft.html)(a[, n, axis, norm, out]) | 실수 입력에 대한 1차원 이산 푸리에 변환을 계산합니다. |
| [`irfft`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.irfft.html)(a[, n, axis, norm, out]) | [`rfft`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.rfft.html)의 역을 계산합니다. |
| [`rfft2`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.rfft2.html)(a[, s, axes, norm, out]) | 실수 배열의 2차원 FFT를 계산합니다. |
| [`irfft2`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.irfft2.html)(a[, s, axes, norm, out]) | [`rfft2`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.rfft2.html)의 역을 계산합니다. |
| [`rfftn`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.rfftn.html)(a[, s, axes, norm, out]) | 실수 입력에 대한 N차원 이산 푸리에 변환을 계산합니다. |
| [`irfftn`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.irfftn.html)(a[, s, axes, norm, out]) | [`rfftn`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.rfftn.html)의 역을 계산합니다. |

## 에르미트 FFT

|  |  |
| --- | --- |
| [`hfft`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.hfft.html)(a[, n, axis, norm, out]) | 에르미트 대칭을 갖는 신호, 즉 스펙트럼이 실수인 신호의 FFT를 계산합니다. |
| [`ihfft`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.ihfft.html)(a[, n, axis, norm, out]) | 에르미트 대칭을 갖는 신호의 역 FFT를 계산합니다. |

## 도우미 루틴

|  |  |
| --- | --- |
| [`fftfreq`](generated/numpy.fft.fftfreq.md#numpy.fft.fftfreq "numpy.fft.fftfreq")(n[, d, device]) | 이산 푸리에 변환의 샘플 주파수를 반환합니다. |
| [`rfftfreq`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.rfftfreq.html)(n[, d, device]) | 이산 푸리에 변환의 샘플 주파수를 반환합니다(rfft, irfft와 함께 사용). |
| [`fftshift`](generated/numpy.fft.fftshift.md#numpy.fft.fftshift "numpy.fft.fftshift")(x[, axes]) | 주파수가 0인 성분을 스펙트럼의 중앙으로 옮깁니다. |
| [`ifftshift`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.ifftshift.html)(x[, axes]) | [`fftshift`](generated/numpy.fft.fftshift.md#numpy.fft.fftshift "numpy.fft.fftshift")의 역입니다. |

## 배경 정보

푸리에 분석은 근본적으로 함수를 주기적 성분의 합으로 표현하고, 그 성분들로부터 함수를 복원하는 방법입니다. 함수와 그 푸리에 변환을 모두 이산화된 대응물로 바꾼 것을 이산 푸리에 변환(DFT)이라고 합니다. DFT가 수치 계산의 중심이 된 데에는 고속 푸리에 변환(FFT)이라 불리는 매우 빠른 계산 알고리즘의 덕도 있습니다. 이 알고리즘은 가우스에게도 알려져 있었고(1805), 현재의 형태는 Cooley와 Tukey가 세상에 알렸습니다 [[CT]](#rfb1dc64dd6a5-ct). Press 등 [[NR]](#rfb1dc64dd6a5-nr) 은 푸리에 분석과 그 응용에 대한 이해하기 쉬운 입문을 제공합니다.

이산 푸리에 변환은 입력을 이산 주파수에서 기여하는 성분들로 분리하므로 필터링 등 디지털 신호 처리에 매우 많이 응용됩니다. 이러한 맥락에서 변환의 이산화된 입력은 관례적으로 *시간 영역*(time domain)에 존재하는 *신호*(signal)라고 부릅니다. 출력은 *스펙트럼*(spectrum) 또는 *변환*(transform)이라고 부르며 *주파수 영역*(frequency domain)에 존재합니다.

## 구현 세부 사항

DFT를 정의하는 방법은 지수의 부호, 정규화 등에 따라 여러 가지가 있습니다. 이 구현에서 DFT는 다음과 같이 정의됩니다

\[A_k = \sum_{m=0}^{n-1} a_m \exp\left\{-2\pi i{mk \over n}\right\} \qquad k = 0,\ldots,n-1.\]

DFT는 일반적으로 복소수 입력과 출력에 대해 정의되며, 선형 주파수 \(f\)의 단일 주파수 성분은 복소 지수 \(a_m = \exp\{2\pi i\,f m\Delta t\}\)로 표현됩니다. 여기서 \(\Delta t\)는 샘플링 간격입니다.

결과의 값은 이른바 “표준” 순서를 따릅니다. `A = fft(a, n)`이면 `A[0]`에는 주파수가 0인 항(신호의 합)이 들어 있으며, 실수 입력에 대해 이 값은 항상 순수한 실수입니다. 그다음 `A[1:n/2]`에는 양의 주파수 항이, `A[n/2+1:]`에는 음의 주파수 항이 음의 방향으로 큰 주파수부터 0에 가까운 순서로 들어 있습니다. 입력 점의 수가 짝수이면 `A[n/2]`는 양과 음의 나이퀴스트 주파수를 모두 나타내며, 실수 입력에 대해 역시 순수한 실수입니다. 입력 점의 수가 홀수이면 `A[(n-1)/2]`에는 가장 큰 양의 주파수가, `A[(n+1)/2]`에는 절댓값이 가장 큰 음의 주파수가 들어 있습니다. 루틴 `np.fft.fftfreq(n)`은 출력에서 대응하는 요소의 주파수를 담은 배열을 반환합니다. 루틴 `np.fft.fftshift(A)`는 주파수가 0인 성분이 가운데에 오도록 변환과 그 주파수를 이동하고, `np.fft.ifftshift(A)`는 그 이동을 되돌립니다.

입력 *a*가 시간 영역 신호이고 `A = fft(a)`이면, `np.abs(A)`는 진폭 스펙트럼이고 `np.abs(A)**2`는 파워 스펙트럼입니다. 위상 스펙트럼은 `np.angle(A)`로 얻습니다.

역 DFT는 다음과 같이 정의됩니다

\[a_m = \frac{1}{n}\sum_{k=0}^{n-1}A_k\exp\left\{2\pi i{mk\over n}\right\} \qquad m = 0,\ldots,n-1.\]

이는 지수 인수의 부호와 \(1/n\)에 의한 기본 정규화가 순방향 변환과 다릅니다.

## 타입 승격

[`numpy.fft`](#module-numpy.fft "numpy.fft")는 `float32`와 `complex64` 배열을 각각 `float64`와 `complex128` 배열로 승격합니다. 입력 배열을 승격하지 않는 FFT 구현은 `scipy.fftpack`을 참고하세요.

## 정규화

인수 `norm`은 정변환/역변환 쌍 중 어느 방향의 변환을 어떤 정규화 계수로 스케일링할지 나타냅니다. 기본 정규화(`"backward"`)에서는 정변환(순방향)은 스케일링하지 않고 역변환(역방향)은 \(1/n\)로 스케일링합니다. 키워드 인수 `norm`을 `"ortho"`로 설정하면 정변환과 역변환이 모두 \(1/\sqrt{n}\)으로 스케일링되어 유니터리 변환을 얻을 수 있습니다. 마지막으로 키워드 인수 `norm`을 `"forward"`로 설정하면 정변환은 \(1/n\)로 스케일링되고 역변환은 스케일링되지 않습니다(즉, 기본값 `"backward"`와 정반대입니다). *None*은 하위 호환성을 위한 기본 옵션 `"backward"`의 별칭입니다.

## 실수 변환과 에르미트 변환

입력이 순수한 실수이면 그 변환은 에르미트입니다. 즉 주파수 \(f_k\)의 성분은 주파수 \(-f_k\)의 성분의 켤레 복소수입니다. 이는 실수 입력의 경우 음의 주파수 성분에는 양의 주파수 성분에서 이미 얻을 수 있는 것 외의 정보가 없다는 뜻입니다. [`rfft`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.rfft.html) 계열 함수는 실수 입력에 대해 동작하도록 설계되었으며, 나이퀴스트 주파수까지(이를 포함하여) 양의 주파수 성분만 계산함으로써 이 대칭성을 활용합니다. 따라서 `n`개의 입력 점은 `n/2+1`개의 복소수 출력 점을 만듭니다. 이 계열의 역변환은 입력에 같은 대칭성이 있다고 가정하며, `n`개 점의 출력에 `n/2+1`개의 입력 점을 사용합니다.

이에 대응하여 스펙트럼이 순수한 실수이면 신호는 에르미트입니다. [`hfft`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.hfft.html) 계열 함수는 주파수 영역의 실수 점 `n`개에 대해 입력(시간) 영역의 복소수 점 `n/2+1`개를 사용하여 이 대칭성을 활용합니다.

고차원에서 FFT는 예를 들어 이미지 분석과 필터링에 사용됩니다. FFT의 계산 효율성 덕분에, 시간 영역의 합성곱이 주파수 영역의 점별 곱셈과 동등하다는 성질을 이용하면 큰 합성곱을 더 빠르게 계산하는 방법이 될 수도 있습니다.

## 고차원

2차원에서 DFT는 다음과 같이 정의됩니다

\[A_{kl} = \sum_{m=0}^{M-1} \sum_{n=0}^{N-1} a_{mn}\exp\left\{-2\pi i \left({mk\over M}+{nl\over N}\right)\right\} \qquad k = 0, \ldots, M-1;\quad l = 0, \ldots, N-1,\]

이는 자명한 방식으로 더 높은 차원으로 확장되며, 고차원의 역변환도 같은 방식으로 확장됩니다.

## 참고 문헌

[[CT](#id1)]

Cooley, James W., and John W. Tukey, 1965, “An algorithm for the
machine calculation of complex Fourier series,” *Math. Comput.*
19: 297-301.

[[NR](#id2)]

Press, W., Teukolsky, S., Vetterline, W.T., and Flannery, B.P., 2007, *Numerical Recipes: The Art of Scientific Computing*, ch. 12-13. Cambridge Univ. Press, Cambridge, UK.

## 예제

예제는 각 함수를 참고하세요.
