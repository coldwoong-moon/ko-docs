<!-- 원문: https://numpy.org/doc/stable/reference/random/bit_generators/pcg64dxsm.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 순열 합동 제너레이터(Permuted congruential generator, 64비트, PCG64 DXSM)

**class numpy.random.PCG64DXSM(*seed=None*)**
  PCG-64 DXSM 의사 난수 제너레이터의 BitGenerator입니다.

  **매개변수:**
    **seed : {None, int, array_like[ints], SeedSequence}, 선택 사항**
      [`BitGenerator`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.BitGenerator.html)를 초기화할 시드입니다. None이면 예측할 수 없는 새로운 엔트로피를 OS에서 가져옵니다. `int`나 `array_like[ints]`를 전달하면 [`SeedSequence`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.SeedSequence.html)에 전달되어 [`BitGenerator`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.BitGenerator.html)의 초기 상태를 도출합니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.SeedSequence.html) 인스턴스를 전달할 수도 있습니다.

  참고 사항

  PCG-64 DXSM은 O’Neill의 순열 합동 제너레이터를 128비트로 구현한 것입니다 ([[1]](#rad26d0f7d970-1), [[2]](#rad26d0f7d970-2)). PCG-64 DXSM의 주기는 \(2^{128}\)이며, 임의의 단계만큼 전진하는 기능과 \(2^{127}\)개의 스트림을 지원합니다. 여기서 사용하는 PCG 계열의 구체적인 구성원은 PCG CM DXSM 128/64입니다. [`PCG64`](pcg64.md#numpy.random.PCG64 "numpy.random.PCG64")와 다른 점은 더 강력한 DXSM 출력 함수와 LCG의 64비트 “저비용 승수(cheap multiplier)”를 사용하고, 전진한 뒤 출력하는 대신 전진하기 전의 상태에서 출력한다는 것입니다.

  [`PCG64DXSM`](#numpy.random.PCG64DXSM "numpy.random.PCG64DXSM")은 배정밀도 실수와 부호 없는 32비트 및 64비트 정수를 만드는 함수 포인터가 들어 있는 캡슐을 제공합니다. 이 함수들은 Python에서 직접 사용할 수 없으며, [`Generator`](../generator.md#numpy.random.Generator "numpy.random.Generator")나 저수준 접근을 지원하는 비슷한 객체를 통해 사용해야 합니다.

  RNG를 임의의 단계만큼 전진시키는 `advance` 메서드를 지원합니다. PCG-64 DXSM RNG의 상태는 128비트 부호 없는 정수 2개로 표현됩니다.

  **상태와 시드 설정**

  [`PCG64DXSM`](#numpy.random.PCG64DXSM "numpy.random.PCG64DXSM") 상태 벡터는 부호 없는 128비트 값 2개로 이루어지며, 외부에서는 Python int로 표현됩니다. 하나는 PRNG의 상태로, 선형 합동 제너레이터(LCG)에 의해 전진합니다. 두 번째는 LCG에서 사용하는 고정된 홀수 증분입니다.

  입력 시드는 [`SeedSequence`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.SeedSequence.html)로 처리되어 두 값을 모두 생성합니다. 증분은 따로 설정할 수 없습니다.

  **병렬 기능**

  병렬 애플리케이션에서 BitGenerator를 사용하는 권장 방법은 `SeedSequence.spawn` 메서드로 엔트로피 값을 얻고, 이를 사용해 새 BitGenerator를 생성하는 것입니다.

  ```python
  >>> from numpy.random import Generator, PCG64DXSM, SeedSequence
  >>> sg = SeedSequence(1234)
  >>> rg = [Generator(PCG64DXSM(s)) for s in sg.spawn(10)]
  ```

  **호환성 보장**

  [`PCG64DXSM`](#numpy.random.PCG64DXSM "numpy.random.PCG64DXSM")은 고정된 시드가 항상 같은 무작위 정수 스트림을 생성함을 보장합니다.

  참고 문헌

  [[1](#id1)]

  [“PCG, A Family of Better Random Number Generators”](http://www.pcg-random.org/)

  [[2](#id2)]

  O’Neill, Melissa E. [“PCG: A Family of Simple Fast Space-Efficient
  Statistically Good Algorithms for Random Number Generation”](https://www.cs.hmc.edu/tr/hmc-cs-2014-0905.pdf)

## 상태

|  |  |
| --- | --- |
| [`state`](https://numpy.org/doc/2.5/reference/generated/numpy.random.PCG64DXSM.state.html#numpy.random.PCG64DXSM.state "(numpyref에서)") | PRNG 상태를 가져오거나 설정합니다 |

## 병렬 생성

|  |  |
| --- | --- |
| [`advance`](https://numpy.org/doc/2.5/reference/generated/numpy.random.PCG64DXSM.advance.html#numpy.random.PCG64DXSM.advance "(numpyref에서)")(delta) | delta번 추출한 것처럼 기반 RNG를 전진시킵니다. |
| [`jumped`](https://numpy.org/doc/2.5/reference/generated/numpy.random.PCG64DXSM.jumped.html#numpy.random.PCG64DXSM.jumped "(numpyref에서)")([jumps]) | 상태를 점프시킨 새 비트 제너레이터를 반환합니다. |

## 확장

|  |  |
| --- | --- |
| [`cffi`](https://numpy.org/doc/2.5/reference/generated/numpy.random.PCG64DXSM.cffi.html#numpy.random.PCG64DXSM.cffi "(numpyref에서)") | CFFI 인터페이스 |
| [`ctypes`](https://numpy.org/doc/2.5/reference/generated/numpy.random.PCG64DXSM.ctypes.html#numpy.random.PCG64DXSM.ctypes "(numpyref에서)") | ctypes 인터페이스 |
