<!-- 원문: https://networkx.org/documentation/stable/reference/randomness.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 무작위성

난수 생성기(Random Number Generator, RNG)는 네트워크를 생성하고, 그리고, 특성을 계산하거나 조작할 때 자주 사용합니다. NetworkX는 두 가지 표준 RNG, 즉 NumPy의 [`numpy.random`](https://numpy.org/doc/stable/reference/random/index.html) 패키지와 Python에 내장된 [`random`](../../python/library/random.md#module-random "(in Python v3.15)") 패키지 중 하나를 사용하는 함수를 제공합니다. 둘은 같은 난수 생성 알고리즘(메르센 트위스터)을 제공합니다. 인터페이스는 비슷하면서도(위험할 정도로 비슷하면서도) 서로 다릅니다. 둘 다 단일 세션의 모든 프로그램이 공유하는 생성기의 전역 기본 인스턴스를 제공합니다. 대부분의 경우 NetworkX가 설정한 대로 RNG를 사용하면 되며, 합리적인 의사 난수 결과(통계적으로는 무작위이지만 결정론적인 방식으로 만들어진 결과)를 얻게 됩니다.

때로는 수를 생성하는 방식을 더 세밀하게 제어하고 싶을 수 있습니다. 특히 과학 논문 발표나 디버깅을 위해 결과를 재현할 수 있게 하려면 생성기의 `seed`를 설정해야 합니다. 두 RNG 패키지 모두 시드를 임의의 정수로 설정해 이후 생성되는 값을 결정하는 쉬운 함수가 있습니다. 이 패키지는(그리고 다른 많은 패키지도) 두 RNG를 모두 사용하므로 두 RNG의 `seed`를 모두 설정해야 할 수 있습니다. 엄격하게 둘 중 하나만 사용하더라도, 다른 하나를 사용하는 다른 패키지를 쓰게 될 수 있습니다. 두 전역 RNG의 상태는 각 RNG의 시드를 임의의 정수로 설정하기만 하면 설정할 수 있습니다.

```python
>>> import random
>>> random.seed(246)        # or any integer
>>> import numpy as np
>>> np.random.seed(4812)
```

많은 사용자는 이 정도의 제어로 만족할 것입니다.

더 세밀한 제어를 원하는 사람을 위해, RNG를 사용하는 함수에는 선택적 인수가 있습니다. 이 인수의 이름은 `seed`이지만 RNG의 시드 이상의 것을 결정합니다. 함수에 어떤 RNG 패키지를 사용할지, 그리고 전역 RNG를 사용할지 지역 RNG를 사용할지 알려 줍니다.

```python
>>> from networkx import path_graph, random_layout
>>> G = path_graph(9)
>>> pos = random_layout(G, seed=None)  # use (either) global default RNG
>>> pos = random_layout(G, seed=42)  # local RNG just for this call
>>> pos = random_layout(G, seed=numpy.random)  # use numpy global RNG
>>> random_state = numpy.random.RandomState(42)
>>> pos = random_layout(G, seed=random_state)  # use/reuse your own RNG
```

RNG를 사용하는 각 NetworkX 함수는 하나의 RNG 패키지를 염두에 두고 작성되었습니다. 기본적으로 [`random`](../../python/library/random.md#module-random "(in Python v3.15)")이나 [`numpy.random`](https://numpy.org/doc/stable/reference/random/index.html) 중 하나를 사용합니다. 하지만 모든 코드에 단일 RNG만 사용하려는 사용자도 있습니다. 이 `seed` 인수는 함수가 [`random`](../../python/library/random.md#module-random "(in Python v3.15)")용으로 작성되었더라도 모든 함수가 [`numpy.random`](https://numpy.org/doc/stable/reference/random/index.html) RNG를 사용할 수 있게 하는 메커니즘을 제공합니다. 동작 방식은 다음과 같습니다.

기본 동작(`seed=None`일 때)은 함수가 선호하는 패키지의 전역 RNG를 사용하는 것입니다. seed를 정숫값으로 설정하면 지정한 시드 값으로 지역 RNG를 만들어 (다른 함수에 대한 호출을 포함해) 그 함수가 실행되는 동안 사용한 다음 버립니다. 또는 `seed=numpy.random`을 지정해 함수가 기대하는 것과 관계없이 전역 numpy RNG를 사용하도록 할 수 있습니다. 마지막으로, 함수가 사용할 numpy RNG를 직접 제공할 수 있습니다. 그러면 그 RNG를 다른 함수나 심지어 sklearn 같은 다른 패키지에서도 사용할 수 있습니다. 이렇게 하면 프로젝트의 모든 난수에 단일 RNG를 사용할 수 있습니다.

[`random`](../../python/library/random.md#module-random "(in Python v3.15)") 패키지 API용으로 작성된 NetworkX 함수의 `seed`에 [`random`](../../python/library/random.md#module-random "(in Python v3.15)") 방식의 RNG를 할당할 수는 있지만, numpy RNG 인터페이스에는 좋은 기능이 너무 많아 [`random`](../../python/library/random.md#module-random "(in Python v3.15)") 방식의 RNG가 모든 함수에서 동작한다고 보장할 수 없습니다. 실제로는 [`random`](../../python/library/random.md#module-random "(in Python v3.15)") RNG만 사용해도 대부분의 일을 할 수 있습니다(numpy를 사용할 수 없을 때 유용합니다). 하지만 numpy를 사용할 수 있으면 더 많은 것을 할 수 있습니다.

요약하면, `seed` 인수를 무시하고 전역 RNG를 사용해도 됩니다. `seed=numpy.random`으로 numpy 전역 RNG만 사용하도록 지정할 수 있습니다. 정수 시드 값을 제공해 지역 RNG를 사용할 수 있습니다. 그리고 직접 만든 numpy RNG를 제공해 모든 함수에서 재사용할 수 있습니다. 계산에 단일 RNG를 사용하려면 numpy RNG를 사용하는 편이 더 쉽습니다.
