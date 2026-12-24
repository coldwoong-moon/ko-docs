<!-- 원문: https://numpy.org/doc/stable/reference/random/bit_generators/philox.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Philox 카운터 기반 RNG

**class numpy.random.Philox(*seed=None*, *counter=None*, *key=None*)**
  Philox(4x64) 의사 난수 제너레이터의 컨테이너입니다.

  **매개변수:**
    **seed : {None, int, array_like[ints], SeedSequence}, 선택 사항**
      [`BitGenerator`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.BitGenerator.html)를 초기화할 시드입니다. None이면 예측할 수 없는 새로운 엔트로피를 OS에서 가져옵니다. `int`나 `array_like[ints]`를 전달하면 [`SeedSequence`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.SeedSequence.html)에 전달되어 [`BitGenerator`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.BitGenerator.html)의 초기 상태를 도출합니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.SeedSequence.html) 인스턴스를 전달할 수도 있습니다.

    **counter : {None, int, array_like}, 선택 사항**
      Philox 상태에 사용할 카운터입니다. [0, 2**256) 범위의 Python int(2.x에서는 long) 또는 요소가 4개인 uint64 배열일 수 있습니다. 지정하지 않으면 RNG는 0으로 초기화됩니다.

    **key : {None, int, array_like}, 선택 사항**
      Philox 상태에 사용할 키입니다. `seed`와 달리 key의 값은 직접 설정됩니다. [0, 2**128) 범위의 Python int 또는 요소가 2개인 uint64 배열일 수 있습니다. *key*와 `seed`를 함께 사용할 수는 없습니다.

  **어트리뷰트:**
    **lock: threading.Lock**
      같은 비트 제너레이터를 상태를 손상시키지 않고 여러 Generator에서 사용할 수 있도록 공유되는 Lock 인스턴스입니다. 비트 제너레이터로부터 값을 생성하는 코드는 그 비트 제너레이터의 잠금을 보유해야 합니다.

  참고 사항

  Philox는 암호화 함수의 더 약하고 더 빠른 버전에 기반한 카운터 기반 설계를 사용하는 64비트 PRNG입니다 ([[1]](#r40f8e2ad755a-1)). 서로 다른 key 값을 사용하는 인스턴스는 독립적인 시퀀스를 만듭니다. Philox의 주기는 \(2^{256} - 1\)이며, 임의의 전진과 \(2^{128}\) 단위로 시퀀스를 점프하는 기능을 지원합니다. 이러한 기능 덕분에 서로 겹치지 않는 여러 시퀀스를 생성할 수 있습니다.

  [`Philox`](#numpy.random.Philox "numpy.random.Philox")는 배정밀도 실수와 부호 없는 32비트 및 64비트 정수를 만드는 함수 포인터가 들어 있는 캡슐을 제공합니다. 이 함수들은 Python에서 직접 사용할 수 없으며, [`Generator`](../generator.md#numpy.random.Generator "numpy.random.Generator")나 저수준 접근을 지원하는 비슷한 객체를 통해 사용해야 합니다.

  **상태와 시드 설정**

  [`Philox`](#numpy.random.Philox "numpy.random.Philox") 상태 벡터는 요소가 4개인 uint64 배열로 인코딩된 256비트 값과 요소가 2개인 uint64 배열로 인코딩된 128비트 값으로 이루어집니다. 전자는 64비트 난수가 4개 만들어질 때마다 1씩 증가하는 카운터입니다. 후자는 만들어지는 시퀀스를 결정하는 키입니다. 서로 다른 키를 사용하면 독립적인 시퀀스가 만들어집니다.

  입력 `seed`는 [`SeedSequence`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.SeedSequence.html)로 처리되어 키를 생성합니다. 카운터는 0으로 설정됩니다.

  또는 `seed` 매개변수를 생략하고 `key`와 `counter`를 직접 설정할 수도 있습니다.

  **병렬 기능**

  병렬 애플리케이션에서 BitGenerator를 사용하는 권장 방법은 `SeedSequence.spawn` 메서드로 엔트로피 값을 얻고, 이를 사용해 새 BitGenerator를 생성하는 것입니다.

  ```python
  >>> from numpy.random import Generator, Philox, SeedSequence
  >>> sg = SeedSequence(1234)
  >>> rg = [Generator(Philox(s)) for s in sg.spawn(10)]
  ```

  병렬 애플리케이션에서 [`Philox`](#numpy.random.Philox "numpy.random.Philox")를 사용하려면 `jumped` 메서드를 호출해 \(2^{128}\)개의 난수를 생성한 것처럼 상태를 전진시킬 수 있습니다. 또는 `advance`를 사용해 [0, 2**256) 범위의 임의의 양의 단계만큼 카운터를 전진시킬 수 있습니다. `jumped`를 사용할 때는 구간들이 같은 시퀀스에서 나오도록 모든 제너레이터를 연쇄적으로 연결해야 합니다.

  ```python
  >>> from numpy.random import Generator, Philox
  >>> bit_generator = Philox(1234)
  >>> rg = []
  >>> for _ in range(10):
  ...    rg.append(Generator(bit_generator))
  ...    bit_generator = bit_generator.jumped()
  ```

  또는 인스턴스마다 다른 키를 사용하도록 서로 다른 키의 시퀀스를 사용하여 병렬 애플리케이션에서 [`Philox`](#numpy.random.Philox "numpy.random.Philox")를 사용할 수 있습니다.

  ```python
  >>> key = 2**96 + 2**33 + 2**17 + 2**9
  >>> rg = [Generator(Philox(key=key+i)) for i in range(10)]
  ```

  **호환성 보장**

  [`Philox`](#numpy.random.Philox "numpy.random.Philox")는 고정된 `seed`가 항상 같은 무작위 정수 스트림을 생성함을 보장합니다.

  참고 문헌

  [[1](#id1)]

  John K. Salmon, Mark A. Moraes, Ron O. Dror, and David E. Shaw,
  “Parallel Random Numbers: As Easy as 1, 2, 3,” Proceedings of
  the International Conference for High Performance Computing,
  Networking, Storage and Analysis (SC11), New York, NY: ACM, 2011.

  예제

  ```python
  >>> from numpy.random import Generator, Philox
  >>> rg = Generator(Philox(1234))
  >>> rg.standard_normal()
  0.123  # random
  ```

## 상태

|  |  |
| --- | --- |
| [`state`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Philox.state.html#numpy.random.Philox.state "(numpyref에서)") | PRNG 상태를 가져오거나 설정합니다 |

## 병렬 생성

|  |  |
| --- | --- |
| [`advance`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Philox.advance.html#numpy.random.Philox.advance "(numpyref에서)")(delta) | delta번 추출한 것처럼 기반 RNG를 전진시킵니다. |
| [`jumped`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Philox.jumped.html#numpy.random.Philox.jumped "(numpyref에서)")([jumps]) | 상태를 점프시킨 새 비트 제너레이터를 반환합니다 |

## 확장

|  |  |
| --- | --- |
| [`cffi`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Philox.cffi.html#numpy.random.Philox.cffi "(numpyref에서)") | CFFI 인터페이스 |
| [`ctypes`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Philox.ctypes.html#numpy.random.Philox.ctypes "(numpyref에서)") | ctypes 인터페이스 |
