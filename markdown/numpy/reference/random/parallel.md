<!-- 원문: https://numpy.org/doc/stable/reference/random/parallel.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 병렬 난수 생성

여러 프로세스(로컬 또는 분산)에 걸쳐 반복 가능한 의사 난수를 만드는 데 사용할 수 있는 네 가지 주요 전략이 구현되어 있습니다.

## [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)") 스폰

NumPy에서는 `spawn()` 메서드를 통해 (매우 높은 확률로) 독립적인 새 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")와 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator") 인스턴스를 스폰할 수 있습니다. 이 스폰은 비트 제너레이터의 난수 스트림을 초기화하는 데 사용되는 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")가 구현합니다.

[`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")는 사용자가 제공한 시드(보통 어떤 크기의 정수)를 처리하여 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")의 초기 상태로 변환하는 알고리즘을 구현합니다([implements an algorithm](https://www.pcg-random.org/posts/developing-a-seed_seq-alternative.html) 참고). 해싱 기법을 사용해 (적어도 매우 높은 확률로) 품질이 낮은 시드가 고품질의 초기 상태로 바뀌도록 보장합니다.

예를 들어 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937")의 상태는 624개의 `uint32` 정수로 이루어집니다. 32비트 정수 시드를 받는 단순한 방법은 상태의 마지막 요소만 32비트 시드로 설정하고 나머지는 0으로 두는 것입니다. 이는 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937")의 유효한 상태이지만 좋은 상태는 아닙니다. 메르센 트위스터 알고리즘은 0이 너무 많으면 문제를 겪습니다([suffers if there are too many 0s](http://www.math.sci.hiroshima-u.ac.jp/m-mat/MT/MT2002/emt19937ar.html) 참고). 마찬가지로 인접한 두 32비트 정수 시드(예: `12345`와 `12346`)는 매우 비슷한 스트림을 만듭니다.

[`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")는 좋은 눈사태 특성([avalanche properties](https://en.wikipedia.org/wiki/Avalanche_effect))을 가진 정수 해시를 연속으로 사용해, 입력의 어떤 비트를 뒤집든 출력의 어떤 비트가 뒤집힐 확률이 약 50%가 되도록 함으로써 이러한 문제를 피합니다. 서로 매우 가까운 두 입력 시드는 (매우 높은 확률로) 서로 매우 먼 초기 상태를 만듭니다. 또한 임의 크기의 정수나 정수 리스트를 제공할 수 있도록 구성되어 있습니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")는 제공된 모든 비트를 받아 함께 섞어, 이를 사용하는 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")가 자신을 초기화하는 데 필요한 만큼의 비트를 만듭니다.

이러한 특성을 종합하면, 사용자가 제공한 일반적인 시드를 단순히 증가하는 카운터와 안전하게 섞어 (매우 높은 확률로) 서로 독립적인 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)") 상태를 얻을 수 있습니다. 이를 사용하기 쉽고 잘못 사용하기 어려운 API로 감쌀 수 있습니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")가 사용자가 제공한 작은 시드와 관련된 많은 문제를 해결하려고 하지만, 사람이 고른 시드로 인해 생기는 남은 편향을 피하기 위해 여전히 [`secrets.randbits`](../../../python/library/secrets.md#secrets.randbits "(in Python v3.15)")를 사용해 128비트의 엔트로피를 가진 시드를 생성하기를 [권장](index.md#recommend-secrets-randbits)한다는 점에 유의하세요.

```python
from numpy.random import SeedSequence, default_rng

ss = SeedSequence(12345)

# Spawn off 10 child SeedSequences to pass to child processes.
child_seeds = ss.spawn(10)
streams = [default_rng(s) for s in child_seeds]
```

편의를 위해 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")를 직접 사용하지 않아도 됩니다. 위의 `streams`는 [`spawn`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.spawn.html#numpy.random.Generator.spawn "(numpyref에서)")을 통해 부모 제너레이터에서 직접 스폰할 수 있습니다.

```python
parent_rng = default_rng(12345)
streams = parent_rng.spawn(10)
```

자식 객체도 스폰하여 손자를 만들 수 있으며, 이후로도 마찬가지입니다. 각 자식은 스폰된 자식 객체 트리에서의 위치를 사용자가 제공한 시드와 섞은 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")를 가지며, 이를 통해 (매우 높은 확률로) 독립적인 스트림을 생성합니다.

```python
grandchildren = streams[0].spawn(4)
```

이 기능을 사용하면 프로세스 간 조정 없이 언제 어떻게 스트림을 나눌지 지역적으로 결정할 수 있습니다. 겹침을 피하려고 공간을 미리 할당하거나 공통 전역 서비스에 스트림을 요청할 필요가 없습니다. 이 일반적인 “트리 해싱” 방식은 numpy 고유의 것은 아니지만([not unique to numpy](https://www.iro.umontreal.ca/~lecuyer/myftp/papers/parallel-rng-imacs.pdf)) 아직 널리 퍼지지는 않았습니다. Python에서는 점점 더 유연한 병렬화 메커니즘을 사용할 수 있으며, 이 방식은 그런 종류의 사용에 매우 잘 맞습니다.

이 방식을 사용하면 도출하는 스트림의 수를 알 때 충돌 확률의 상한을 추정할 수 있습니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")는 기본적으로 시드와 스폰 트리 경로를 포함한 입력을 128비트 풀로 해싱합니다. 비관적으로 추정했을 때([[1]](#id3)) 이 풀에서 충돌이 일어날 확률은 약 \(n^2*2^{-128}\)이며, 여기서 *n*은 스폰된 스트림의 수입니다. 프로그램이 공격적으로 백만 개, 즉 약 \(2^{20}\)개의 스트림을 사용한다면, 그중 적어도 한 쌍이 동일할 확률은 약 \(2^{-88}\)로, 확실히 무시해도 되는 영역에 있습니다 ([[2]](#id4)).

[[1](#id1)]

이 알고리즘은 충돌이 일어날 수 있는 여러 방식을 제거하도록 신중하게 설계되었습니다. 예를 들어 한 단계만 스폰하면 모든 상태가 고유함이 보장됩니다. 그러나 냅킨에 단순한 상한을 어림해 보고 실제 확률은 그보다 낮다는 것을 알고 안심하는 편이 더 쉽습니다.

[[2](#id2)]

이 계산에서는 각 스트림에서 추출하는 숫자의 양을 대부분 무시할 수 있습니다. [`PCG64`](bit_generators/pcg64.md#numpy.random.PCG64 "numpy.random.PCG64")에 대한 기술적 세부 사항은 [PCG64를 PCG64DXSM으로 업그레이드](upgrading-pcg64.md#upgrading-pcg64)를 참고하세요. 우리가 제공하는 다른 PRNG에는 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)") 풀이 단 한 비트라도 다르면 겹침을 피하는 추가 보호 장치가 내장되어 있습니다. [`PCG64DXSM`](bit_generators/pcg64dxsm.md#numpy.random.PCG64DXSM "numpy.random.PCG64DXSM")에는 길이가 \(2^{128}\)인 각 순환의 주기 안에서의 위치 외에도 시드로 결정되는 \(2^{127}\)개의 별도 순환이 있으므로, 같은 순환이나 가까운 순환에 놓이는 *동시에* 그 순환 안의 가까운 위치를 시드로 설정해야 합니다. [`Philox`](bit_generators/philox.md#numpy.random.Philox "numpy.random.Philox")에는 시드로 결정되는 완전히 독립적인 순환이 있습니다. [`SFC64`](bit_generators/sfc64.md#numpy.random.SFC64 "numpy.random.SFC64")는 64비트 카운터를 포함하므로 모든 고유한 시드는 다른 어떤 시드로부터도 최소 \(2^{64}\)번 반복만큼 떨어져 있습니다. 마지막으로 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937")은 상상할 수 없을 만큼 긴 주기를 가지고 있습니다. 실패가 관찰된다면 그것은 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)") 내부에서 충돌이 일어나는 경우일 것입니다.

## 정수 시드의 시퀀스

앞 절에서 설명한 것처럼 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")는 정수 시드뿐만 아니라 임의 길이의 (음이 아닌) 정수 시퀀스도 받을 수 있습니다. 조금만 주의를 기울이면 이 기능을 사용해, 스폰과 비슷한 안전성을 보장하면서 안전한 병렬 PRNG 스트림을 얻는 *임시* 방식을 설계할 수 있습니다.

예를 들어 흔한 사용 사례는 워커 프로세스에 전체 계산을 위한 루트 시드 정수 하나와 정수 워커 ID(또는 작업 ID, 배치 ID 등 더 세분화된 것)를 전달하는 것입니다. 이러한 ID가 결정론적이고 고유하게 만들어진다면, ID와 루트 시드 정수를 리스트로 결합하여 재현 가능한 병렬 PRNG 스트림을 도출할 수 있습니다.

```python
# default_rng() and each of the BitGenerators use SeedSequence underneath, so
# they all accept sequences of integers as seeds the same way.
from numpy.random import default_rng

def worker(root_seed, worker_id):
    rng = default_rng([worker_id, root_seed])
    # Do work ...

root_seed = 0x8c3c010cb4754c905776bdac5ee7501
results = [worker(root_seed, worker_id) for worker_id in range(10)]
```

이 방법은 루트 시드와 ID를 다시 하나의 정수 시드 값으로 결합하려고 했던, 과거에 사용된 여러 안전하지 않은 전략을 대체할 수 있습니다. 예를 들어 사용자가 워커 ID를 루트 시드에 더하는 것을 흔히 볼 수 있으며, 특히 레거시 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState") 코드에서 그렇습니다.

```python
# UNSAFE! Do not do this!
worker_seed = root_seed + worker_id
rng = np.random.RandomState(worker_seed)
```

이런 방식으로 구성한 병렬 프로그램을 한 번 실행할 때는 각 워커가 서로 다른 스트림을 갖는 것이 맞습니다. 그러나 서로 다른 시드로 프로그램을 여러 번 호출하면 워커 시드 집합이 겹칠 가능성이 상당히 높습니다. 이렇게 반복 실행할 때 루트 시드를 겨우 한두 증분만큼만 바꾸는 일은 (저자 자신의 경험으로도) 드물지 않습니다. 워커 시드도 워커 ID의 작은 증분으로 도출된다면, 워커의 일부가 동일한 결과를 반환하여 전체 결과 앙상블에 편향을 일으킵니다.

워커 ID와 루트 시드를 정수 리스트로 결합하면 이 위험이 사라집니다. 시드를 대충 설정하는 관행도 여전히 꽤 안전합니다.

이 방식에서는 추가 ID가 고유하고 결정론적으로 만들어져야 합니다. 이를 위해 워커 프로세스 간 조정이 필요할 수 있습니다. 변하는 ID를 변하지 않는 루트 시드 *앞에* 두기를 권장합니다. `spawn`은 사용자가 제공한 시드 뒤에 정수를 *덧붙이므로*, 이 *임시* 메커니즘과 스폰을 함께 사용하거나 스폰할 수도 있는 라이브러리 코드에 객체를 전달하는 경우에는 충돌을 피하기 위해 워커 ID를 뒤에 덧붙이기보다 앞에 붙이는 편이 조금 더 안전합니다.

```python
# Good.
worker_seed = [worker_id, root_seed]

# Less good. It will *work*, but it's less flexible.
worker_seed = [root_seed, worker_id]
```

이러한 주의 사항을 염두에 두면, 충돌에 대한 안전성 보장은 앞 절에서 설명한 스폰과 거의 같습니다. 알고리즘의 메커니즘도 같습니다.

## 독립적인 스트림

[`Philox`](bit_generators/philox.md#numpy.random.Philox "numpy.random.Philox")는 약한 암호화 기본 요소를 사용해 증가하는 카운터를 암호화함으로써 값을 생성하는 카운터 기반 RNG입니다. 시드는 암호화에 사용되는 키를 결정합니다. 고유한 키는 고유하고 독립적인 스트림을 만듭니다. [`Philox`](bit_generators/philox.md#numpy.random.Philox "numpy.random.Philox")에서는 시드 설정 알고리즘을 우회하여 128비트 키를 직접 설정할 수 있습니다. 비슷하지만 서로 다른 키도 여전히 독립적인 스트림을 만듭니다.

```python
import secrets
from numpy.random import Philox

# 128-bit number as a seed
root_seed = secrets.getrandbits(128)
streams = [Philox(key=root_seed + stream_id) for stream_id in range(10)]
```

이 방식에서는 스트림 ID를 재사용하지 않아야 합니다. 이를 위해 병렬 프로세스 간 조정이 필요할 수 있습니다.

## BitGenerator 상태 점프

`jumped`는 많은 수의 난수를 추출한 *것처럼* BitGenerator의 상태를 전진시키고, 이 상태를 가진 새 인스턴스를 반환합니다. 구체적인 추출 횟수는 BitGenerator마다 다르며 \(2^{64}\)에서 \(2^{128}\)까지입니다. 또한 *추출한 것처럼* 처리되는 횟수는 해당 BitGenerator가 만드는 기본 난수의 크기에도 의존합니다. `jumped`를 지원하는 BitGenerator와 함께 BitGenerator의 주기, 점프 크기, 기본 부호 없는 난수의 비트 수를 아래에 나열합니다.

| BitGenerator | 주기 | 점프 크기 | 추출당 비트 수 |
| --- | --- | --- | --- |
| [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937") | \(2^{19937}-1\) | \(2^{128}\) | 32 |
| [`PCG64`](bit_generators/pcg64.md#numpy.random.PCG64 "numpy.random.PCG64") | \(2^{128}\) | \(~2^{127}\) ([[3]](#id8)) | 64 |
| [`PCG64DXSM`](bit_generators/pcg64dxsm.md#numpy.random.PCG64DXSM "numpy.random.PCG64DXSM") | \(2^{128}\) | \(~2^{127}\) ([[3]](#id8)) | 64 |
| [`Philox`](bit_generators/philox.md#numpy.random.Philox "numpy.random.Philox") | \(2^{256}\) | \(2^{128}\) | 64 |

[3]
([1](#id6),[2](#id7))

점프 크기는 \((\phi-1)*2^{128}\)이며, 여기서 \(\phi\)는 황금비입니다. 점프가 주기를 순환함에 따라 이웃한 스트림 사이의 실제 거리는 점프 크기보다 천천히 작아지지만, 이런 식으로 황금비를 사용하는 것은 상태를 주기 전체에 최적으로 퍼뜨리는 저불일치 시퀀스(low-discrepancy sequence)를 구성하는 고전적인 방법입니다. 평생 점프하더라도 그 거리가 겹칠 만큼 작아질 정도로 점프할 수는 없습니다.

`jumped`를 사용하면 겹치지 않을 만큼 충분히 긴 블록을 만들 수 있습니다.

```python
import secrets
from numpy.random import PCG64

seed = secrets.getrandbits(128)
blocked_rng = []
rng = PCG64(seed)
for i in range(10):
    blocked_rng.append(rng.jumped(i))
```

`jumped`를 사용할 때는 이미 사용한 스트림으로 점프하지 않도록 주의해야 합니다. 위 예제에서 나중에 `blocked_rng[0].jumped()`를 사용하면 `blocked_rng[1]`과 겹치므로 사용할 수 없습니다. 독립적인 스트림과 마찬가지로, 여기서 메인 프로세스가 점프로 스트림을 10개 더 나누려면 `range(10, 20)`으로 시작해야 합니다. 그렇지 않으면 같은 스트림을 다시 만들게 됩니다. 반면 스트림을 신중하게 구성하면 겹치지 않는 스트림이 보장됩니다.
