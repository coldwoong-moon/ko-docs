<!-- 원문: https://numpy.org/doc/stable/reference/random/bit_generators/sfc64.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# SFC64 Small Fast Chaotic PRNG(작고 빠른 카오스 PRNG)

**class numpy.random.SFC64(*seed=None*)**
  Chris Doty-Humphrey의 Small Fast Chaotic PRNG를 위한 BitGenerator입니다.

  **매개변수:**
    **seed : {None, int, array_like[ints], SeedSequence}, 선택 사항**
      [`BitGenerator`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.BitGenerator.html)를 초기화할 시드입니다. None이면 예측할 수 없는 새로운 엔트로피를 OS에서 가져옵니다. `int`나 `array_like[ints]`를 전달하면 [`SeedSequence`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.SeedSequence.html)에 전달되어 [`BitGenerator`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.BitGenerator.html)의 초기 상태를 도출합니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.SeedSequence.html) 인스턴스를 전달할 수도 있습니다.

  참고 사항

  [`SFC64`](#numpy.random.SFC64 "numpy.random.SFC64")는 Chris Doty-Humphrey의 Small Fast Chaotic PRNG를 256비트로 구현한 것입니다 ([[1]](#r50352647a6aa-1)). [`SFC64`](#numpy.random.SFC64 "numpy.random.SFC64")에는 시드에 따라 놓일 수 있는 서로 다른 순환이 몇 가지 있으며, 기대 주기는 약 \(2^{255}\)입니다 ([[2]](#r50352647a6aa-2)). [`SFC64`](#numpy.random.SFC64 "numpy.random.SFC64")는 64비트 카운터를 포함하므로 절대적인 최소 순환 길이는 \(2^{64}\)이고, 서로 다른 시드는 최소 \(2^{64}\)번 반복하는 동안 서로 만나지 않습니다.

  [`SFC64`](#numpy.random.SFC64 "numpy.random.SFC64")는 배정밀도 실수와 부호 없는 32비트 및 64비트 정수를 만드는 함수 포인터가 들어 있는 캡슐을 제공합니다. 이 함수들은 Python에서 직접 사용할 수 없으며, [`Generator`](../generator.md#numpy.random.Generator "numpy.random.Generator")나 저수준 접근을 지원하는 비슷한 객체를 통해 사용해야 합니다.

  **상태와 시드 설정**

  [`SFC64`](#numpy.random.SFC64 "numpy.random.SFC64") 상태 벡터는 부호 없는 64비트 값 4개로 이루어집니다. 마지막 값은 반복마다 1씩 증가하는 64비트 카운터입니다.

  입력 시드는 [`SeedSequence`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.SeedSequence.html)로 처리되어 처음 3개의 값을 생성하고, 그다음 [`SFC64`](#numpy.random.SFC64 "numpy.random.SFC64") 알고리즘을 적은 횟수만큼 반복하여 섞습니다.

  **호환성 보장**

  [`SFC64`](#numpy.random.SFC64 "numpy.random.SFC64")는 고정된 시드가 항상 같은 무작위 정수 스트림을 생성함을 보장합니다.

  참고 문헌

  [[1](#id1)]

  [“PractRand”](https://pracrand.sourceforge.net/RNG_engines.txt)

  [[2](#id2)]

  [“Random Invertible Mapping Statistics”](https://www.pcg-random.org/posts/random-invertible-mapping-statistics.html)

## 상태

|  |  |
| --- | --- |
| [`state`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SFC64.state.html#numpy.random.SFC64.state "(numpyref에서)") | PRNG 상태를 가져오거나 설정합니다 |

## 확장

|  |  |
| --- | --- |
| [`cffi`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SFC64.cffi.html#numpy.random.SFC64.cffi "(numpyref에서)") | CFFI 인터페이스 |
| [`ctypes`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SFC64.ctypes.html#numpy.random.SFC64.ctypes "(numpyref에서)") | ctypes 인터페이스 |
