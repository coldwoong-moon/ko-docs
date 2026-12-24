<!-- 원문: https://numpy.org/doc/stable/reference/random/bit_generators/index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 비트 제너레이터

[`Generator`](../generator.md#numpy.random.Generator "numpy.random.Generator")가 만드는 난수 값은 BitGenerator에서 비롯됩니다. BitGenerator는 난수를 직접 제공하지 않으며, 시드 설정, 상태 가져오기와 설정, 상태의 점프나 전진에 쓰이는 메서드와, 제공된 함수에 효율적으로 접근할 수 있는 코드(예: [numba](https://numba.pydata.org))가 사용할 저수준 래퍼에 접근하기 위한 메서드만 포함합니다.

## 지원하는 BitGenerator

포함된 BitGenerator는 다음과 같습니다.

- PCG-64 - 기본값입니다. 임의의 양만큼 전진시킬 수 있는 빠른 제너레이터입니다. [`advance`](https://numpy.org/doc/2.5/reference/random/bit_generators/generated/numpy.random.PCG64.advance.html)의 문서를 참고하세요. PCG-64의 주기는 \(2^{128}\)입니다. 이 종류의 PRNG에 대한 자세한 내용은 [PCG author’s page](https://www.pcg-random.org/) 를 참고하세요.
- PCG-64 DXSM - 병렬 환경에서 더 나은 통계적 특성을 갖는 PCG-64의 업그레이드 버전입니다. 이러한 개선 사항에 대한 자세한 내용은 [PCG64를 PCG64DXSM으로 업그레이드](../upgrading-pcg64.md#upgrading-pcg64)를 참고하세요.
- MT19937 - 표준 Python BitGenerator입니다. \(2^{128}\)번 추출한 것과 같은 상태를 가진 새 제너레이터를 반환하는 [`MT19937.jumped`](https://numpy.org/doc/2.5/reference/generated/numpy.random.MT19937.jumped.html#numpy.random.MT19937.jumped "(numpyref에서)") 함수가 추가되어 있습니다.
- Philox - 임의의 단계만큼 전진하거나 독립적인 스트림을 생성할 수 있는 카운터 기반 제너레이터입니다. 이 종류의 비트 제너레이터에 대한 자세한 내용은 [Random123](https://www.deshawresearch.com/resources_random123.html) 페이지를 참고하세요.
- SFC64 - 무작위 가역 매핑에 기반한 빠른 제너레이터입니다. 보통 네 가지 중 가장 빠른 제너레이터입니다. (조금 더) 자세한 내용은 [SFC author’s page](https://pracrand.sourceforge.net/RNG_engines.txt) 를 참고하세요.

|  |  |
| --- | --- |
| [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")([seed]) | 서로 다른 알고리즘에 기반해 무작위 비트 스트림을 제공하는 범용 BitGenerator의 기본 클래스입니다. |

- [MT19937](mt19937.md)
- [PCG64](pcg64.md)
- [PCG64DXSM](pcg64dxsm.md)
- [Philox](philox.md)
- [SFC64](sfc64.md)

# 시드 설정과 엔트로피

BitGenerator는 난수 값의 스트림을 제공합니다. 재현 가능한 스트림을 생성할 수 있도록 BitGenerator는 시드를 통한 초기 상태 설정을 지원합니다. 제공되는 모든 BitGenerator는 임의 크기의 음이 아닌 정수 또는 그러한 정수의 리스트를 시드로 받습니다. BitGenerator는 이 입력을 받아 BitGenerator의 고품질 내부 상태로 처리해야 합니다. numpy의 모든 BitGenerator는 이 작업을 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")에 위임하며, 이는 해싱 기법을 사용해 품질이 낮은 시드로도 고품질의 초기 상태가 생성되도록 보장합니다.

```python
from numpy.random import PCG64

bg = PCG64(12345678903141592653589793)
```

[`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")는 모범 사례를 편리하게 구현할 수 있도록 설계되었습니다. 확률적 프로그램은 실행할 때마다 결과가 다르도록 기본적으로 OS의 엔트로피를 사용하는 것을 권장합니다. 프로그램은 그 엔트로피를 출력하거나 로그에 남겨야 합니다. 과거의 값을 재현하려면 프로그램은 사용자가 어떤 방법으로든(명령줄 인수가 일반적입니다) 그 값을 제공할 수 있게 하여, 사용자가 그 엔트로피를 다시 입력해 결과를 재현할 수 있어야 합니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")는 사용자와의 소통을 제외한 모든 것을 처리할 수 있으며, 사용자와의 소통은 여러분의 몫입니다.

```python
from numpy.random import PCG64, SeedSequence

# Get the user's seed somehow, maybe through `argparse`.
# If the user did not provide a seed, it should return `None`.
seed = get_user_seed()
ss = SeedSequence(seed)
print(f'seed = {ss.entropy}')
bg = PCG64(ss)
```

기본적으로 OS에서 수집한 엔트로피를 사용하는 128비트 정수를 사용합니다. 이는 numpy에 있는 모든 제너레이터를 초기화하기에 충분한 양의 엔트로피입니다. 일반적인 용도로 32비트 미만의 작은 시드를 사용하는 것은 권장하지 않습니다. 작은 시드 집합만으로 더 큰 상태 공간을 초기화하면 도달할 수 없는 초기 상태가 생깁니다. 모두가 그런 값을 사용하면 편향이 발생합니다.

결과 자체에 *잘못된* 점이 있는 것은 아닙니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")가 수행하는 처리 덕분에 시드 0도 전혀 문제가 없습니다. 단위 테스트나 디버깅을 위해 *어떤* 고정된 값이 필요할 뿐이라면 원하는 시드를 자유롭게 사용하세요. 그러나 결과로부터 추론을 하거나 결과를 발표하려면 더 큰 시드 집합에서 추출하는 것이 좋은 관행입니다.

좋은 시드를 “오프라인”으로 생성해야 한다면 `SeedSequence().entropy`나 표준 라이브러리의 `secrets.randbits(128)`을 사용하는 것이 모두 편리한 방법입니다.

여러 확률적 시뮬레이션을 병렬로 실행해야 한다면 시뮬레이션마다 난수 제너레이터 인스턴스를 만드는 것이 가장 좋은 방법입니다. 난수 스트림이 서로 다른 초기 상태를 갖도록 하려면 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")의 *spawn* 메서드를 사용할 수 있습니다. 예를 들어 다음은 12개의 인스턴스로 된 리스트를 만듭니다.

```python
from numpy.random import PCG64, SeedSequence

# High quality initial entropy
entropy = 0x87351080e25cb0fad77a44a3be03b491
base_seq = SeedSequence(entropy)
child_seqs = base_seq.spawn(12)    # a list of 12 SeedSequences
generators = [PCG64(seq) for seq in child_seqs]
```

초기 난수 제너레이터 인스턴스가 이미 있다면 `spawn` 메서드를 사용해 위의 코드를 줄일 수 있습니다.

```python
from numpy.random import PCG64, SeedSequence
# High quality initial entropy
entropy = 0x87351080e25cb0fad77a44a3be03b491
base_bitgen = PCG64(entropy)
generators = base_bitgen.spawn(12)
```

다른 방법은 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")를 요소들의 튜플로 초기화할 수 있다는 사실을 이용하는 것입니다. 여기서는 기본 엔트로피 값과 정수 `worker_id`를 사용합니다

```python
from numpy.random import PCG64, SeedSequence

# High quality initial entropy
entropy = 0x87351080e25cb0fad77a44a3be03b491
sequences = [SeedSequence((entropy, worker_id)) for worker_id in range(12)]
generators = [PCG64(seq) for seq in sequences]
```

후자의 방법으로 만들어진 시퀀스는 `spawn`으로 만들어진 시퀀스와 다르다는 점에 유의하세요.

|  |  |
| --- | --- |
| [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")([entropy, spawn_key, ...]) | SeedSequence는 여러 엔트로피 원천을 재현 가능한 방식으로 섞어, 독립적이며 겹치지 않을 가능성이 매우 높은 BitGenerator들의 초기 상태를 설정합니다. |
