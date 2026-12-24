<!-- 원문: https://networkx.org/documentation/stable/reference/backends.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 백엔드

별도의 서드 파티 백엔드를 사용해 성능을 높이고 기능을 추가하도록 NetworkX를 구성할 수 있습니다. 백엔드는 선택 사항이고 별도로 설치하며, 사용자 코드에서 직접 또는 환경 변수를 통해 활성화할 수 있습니다.

참고

사용자 정의 NetworkX 백엔드를 만드는 개발자가 사용하는 인터페이스는 자주 업데이트되고 개선되고 있습니다. 매주 열리는 [NetworkX 디스패치 회의](https://scientific-python.org/calendars/networkx.ics)에 참여하는 것은 최신 상태를 따라가고 진행 중인 논의에 기여하는 훌륭한 방법입니다.

## 백엔드 사용자를 위한 문서

NetworkX는 플러그인 디스패치 아키텍처를 사용합니다. 유효한 NetworkX 백엔드는 (임포트될 때가 아니라) 설치될 때 `networkx.backends`라는 [엔트리 포인트](https://packaging.python.org/en/latest/specifications/entry-points)와 선택적인 `networkx.backend_info`를 지정합니다. 이를 통해 NetworkX는 함수 호출을 백엔드로 디스패치(리디렉션)하여 실행이 지정된 백엔드 구현으로 흐르게 할 수 있습니다. 이 설계는 유연성과 통합성을 높여 NetworkX를 더 적응력 있고 효율적으로 만듭니다.

NetworkX는 **명시적으로**(코드를 변경해야 함) 또는 **자동으로**(구성이나 환경 변수를 설정해야 함) 백엔드에 디스패치할 수 있습니다. 백엔드를 사용하는 가장 좋은 방법은 백엔드, 사용 사례, 그리고 백엔드 그래프로 또는 백엔드 그래프에서 자동으로 변환하기를 원하는지에 따라 달라집니다. 그래프의 자동 변환은 항상 사용자가 선택해야 합니다.

백엔드로 명시적으로 디스패치하려면 디스패치할 수 있는 함수에 `backend=` 키워드 인수를 사용하세요. 그러면 입력 NetworkX 그래프를 백엔드 그래프로 변환하고(기본적으로 캐시함) 백엔드 구현을 호출합니다.

백엔드를 명시적으로 사용하는 또 다른 방법은 백엔드 그래프를 직접 만드는 것입니다. 그래프 클래스는 `nx.Graph(backend=...)`처럼 백엔드 그래프를 만드는 `backend=` 키워드 인수를 지원하며, 백엔드에는 데이터를 불러오고 그래프를 만드는 데 사용할 수 있는 자체 함수가 있을 수 있습니다. 디스패치할 수 있는 함수에 백엔드 그래프를 전달하면 변환 없이 백엔드 구현을 호출합니다.

자동 디스패치를 사용하려면 구성 옵션을 설정해야 합니다. 모든 NetworkX 구성은 환경 변수로도 설정할 수 있으며, networkx를 임포트할 때 처리됩니다.

중요

환경 변수(예: `NETWORKX_BACKEND_PRIORITY`)는 임포트 시점에 읽습니다. networkx를 임포트한 뒤에 환경을 수정하는 것(예: `os.environ["NETWORKX_BACKEND_PRIORITY"]` 설정)은 효과가 없습니다.

다음 구성 변수를 지원합니다.

- `nx.config.backend_priority`(`NETWORKX_BACKEND_PRIORITY` 환경 변수)는 백엔드의 리스트로, `nx.pagerank`처럼 그래프를 반환하지 않는 디스패치 가능한 함수를 제어합니다. 이런 함수가 NetworkX 그래프를 입력으로 받아 호출되면, 디스패처는 이 backend_priority 구성에 나열된 백엔드를 순회하면서 이 함수를 구현하는 첫 번째 백엔드를 사용합니다. 입력 NetworkX 그래프는 백엔드 그래프로 변환됩니다(기본적으로 캐시됨). 이 구성을 사용하면 NetworkX 그래프의 유연성과 백엔드 구현의 성능을 모두 활용할 수 있지만, NetworkX 그래프를 만들고 백엔드 그래프로 변환하고 백엔드 그래프를 캐시하는 데 모두 비용이 많이 들 수 있다는 단점이 있습니다.
- `nx.config.backend_priority.algos`(`NETWORKX_BACKEND_PRIORITY_ALGOS` 환경 변수)는 이 설정이 위에서 설명한 것처럼 알고리즘 함수의 디스패치에만 영향을 준다는 점을 강조하기 위해 `nx.config.backend_priority`(`NETWORKX_BACKEND_PRIORITY` 환경 변수) 대신 사용할 수 있습니다.
- `nx.config.backend_priority.generators`(`NETWORKX_BACKEND_PRIORITY_GENERATORS` 환경 변수)는 백엔드의 리스트로, nx.from_pandas_edgelist와 nx.empty_graph처럼 그래프를 반환하는 디스패치 가능한 함수를 제어합니다. 이런 함수가 호출되면 이 backend_priority 구성에 나열된 백엔드 가운데 이 함수를 구현하는 첫 번째 백엔드가 사용되어 백엔드 그래프를 반환합니다. 이 백엔드 그래프를 디스패치 가능한 다른 NetworkX 함수에 전달하면, 백엔드 구현이 존재하면 그것을 사용하고, 없으면 nx.config.fallback_to_nx가 True(기본값은 False)가 아닌 한 기본적으로 예외를 발생시킵니다. 이 구성을 사용하면 NetworkX 그래프를 만들지 않으므로, nx.config.backend_priority.algos를 사용할 때처럼 백엔드 그래프로 변환하고 캐시할 필요도 없어집니다. 하지만 백엔드 그래프가 NetworkX 그래프와 똑같이 동작하지 않을 수 있고, 사용하는 모든 알고리즘을 백엔드가 구현하지 않아 워크플로가 중단될 수 있다는 단점이 있습니다.
- `nx.config.backend_priority.classes`(`NETWORKX_BACKEND_PRIORITY_CLASSES` 환경 변수)는 백엔드의 리스트로, 그래프 클래스를 제어합니다. 예를 들어 이를 사용하면 `nx.Graph(data)`가 백엔드 그래프를 만들 수 있습니다. 장단점은 `nx.config.backend_priority.generators`(위 참고)와 비슷합니다.
- `nx.config.fallback_to_nx`(`NETWORKX_FALLBACK_TO_NX` 환경 변수)는 불리언(기본값 False)으로, 백엔드 그래프가 그 백엔드에서 구현하지 않은 디스패치 가능한 함수에 전달될 때의 동작을 제어합니다. False일 때의 기본 동작은 예외를 발생시키는 것입니다. True이면 백엔드 그래프를 NetworkX 그래프로 변환하고(기본적으로 캐시함) 기본 NetworkX 구현으로 실행합니다. 이 구성을 활성화하면 워크플로에서 사용하는 모든 알고리즘을 백엔드가 구현하지 않더라도 워크플로를 완료할 수 있지만, 입력 백엔드 그래프를 NetworkX 그래프로 변환해야 할 수 있어 비용이 많이 들 수 있다는 단점이 있습니다. 백엔드 그래프가 NetworkX 그래프와 덕 타입 호환이면, 백엔드는 NetworkX 그래프로 변환하지 않고 들어온 그래프를 그대로 사용하도록 선택할 수 있습니다.
- `nx.config.cache_converted_graphs`(`NETWORKX_CACHE_CONVERTED_GRAPHS` 환경 변수)는 불리언(기본값 True)으로, 그래프 변환을 G.__networkx_cache__에 캐시할지를 제어합니다. 캐싱은 반복 변환을 피해 성능을 높일 수 있지만 메모리를 더 사용합니다.

참고

백엔드는 NetworkX 백엔드 이름 지정 관례를 *따라야 합니다*. 예를 들어 백엔드의 이름이 `parallel`이고 `backend=parallel` 또는 `NETWORKX_BACKEND_PRIORITY=parallel`로 지정한다면, 설치되는 패키지는 `nx-parallel`이며, 백엔드 패키지를 직접 임포트하려면 `import nx_parallel`을 사용합니다.

백엔드는 권장하는 사용 방법과, 자신의 그래프 타입이 NetworkX 그래프와 덕 타입 호환인지를 문서화하는 것이 좋습니다. 백엔드 그래프가 NetworkX와 호환되고, 필요하면 변환하고 캐시하면서 워크플로가 백엔드에서 자동으로 “그냥 동작”하기를 원한다면 위의 구성을 모두 사용하세요. 그래프의 자동 변환은 사용자가 선택하는 것이며, 구성을 통해 사용자가 제어할 수 있습니다.

### 예제:

`cugraph` 백엔드가 지원하는 모든 알고리즘 함수에 이 백엔드를 사용합니다. 그래프 생성기 함수는 여전히 NetworkX 그래프를 반환하므로, cugraph가 지원하지 않는 알고리즘 호출은 기본 NetworkX 구현으로 대체될 수 있습니다.

```bash
bash> NETWORKX_BACKEND_PRIORITY=cugraph python my_networkx_script.py
```

함수 호출에 `parallel` 백엔드를 명시적으로 사용합니다.

```python
nx.betweenness_centrality(G, k=10, backend="parallel")
```

백엔드 그래프 타입의 인스턴스를 함수에 전달하여 함수 호출에 `parallel` 백엔드를 명시적으로 사용합니다.

```python
H = nx_parallel.ParallelGraph(G)
nx.betweenness_centrality(H, k=10)
```

`parallel` 백엔드를 명시적으로 사용하고 백엔드별 추가 인수를 전달합니다. 여기서 `get_chunks`는 `parallel` 백엔드에만 있는 인수입니다.

```python
nx.betweenness_centrality(G, k=10, backend="parallel", get_chunks=get_chunks)
```

모든 NetworkX 알고리즘과 생성기에 대해 `cugraph` 백엔드로 자동으로 디스패치하고, 생성기가 반환한 백엔드 그래프 객체를 백엔드가 지원하지 않는 NetworkX 함수에 전달할 수 있게 합니다.

```bash
bash> NETWORKX_BACKEND_PRIORITY_ALGOS=cugraph \\
      NETWORKX_BACKEND_PRIORITY_GENERATORS=cugraph \\
      NETWORKX_FALLBACK_TO_NX=True \\
      python my_networkx_script.py
```

### 어떻게 동작하나요?

NetworkX 코드베이스의 함수를 살펴본 적이 있다면 대부분의 함수에 `@nx._dispatchable` 데코레이터가 있는 것을 보았을 것입니다. 이 데코레이터는 해당하는 백엔드 함수를 사용할 수 있으면 NetworkX 함수가 그 백엔드 함수로 디스패치할 수 있게 합니다. 데코레이터가 적용된 함수가 호출되면 먼저 함수를 실행할 백엔드가 있는지 확인하고, 적절한 백엔드가 지정되지 않았거나 사용할 수 없으면 함수의 NetworkX 버전을 실행합니다.

#### 백엔드 키워드 인수

데코레이터가 적용된 함수가 `backend` kwarg와 함께 호출되면, 지정된 백엔드가 설치되어 있는지 확인하고 로드합니다. 다음으로, 그래프 타입의 백엔드 이름을 담은 `__networkx_backend__`라는 어트리뷰트를 찾아 각 입력 그래프의 백엔드를 먼저 결정함으로써 입력 그래프를 변환할지 확인합니다. 모든 입력 그래프의 백엔드가 `backend` kwarg와 일치하면 원래 입력으로 백엔드의 함수를 호출합니다. 입력 그래프 중 하나라도 `backend` kwarg와 일치하지 않으면 호출하기 전에 백엔드 그래프 타입으로 변환합니다. 백엔드가 이 함수를 구현하지 않는 경우처럼 어떤 단계가 불가능하면 예외가 발생합니다.

#### 백엔드 찾기

데코레이터가 적용된 함수가 `backend` kwarg 없이 호출되면 디스패치할 수 있는 백엔드 함수를 찾으려고 합니다. (`__networkx_backend__` 어트리뷰트를 사용해) 각 입력 그래프 매개변수의 백엔드 타입을 결정하고, 모두 일치하면 가능한 경우 그 백엔드의 함수를 호출합니다. 그렇지 않으면 `backend_priority` 구성에 나열된 백엔드를 순서대로 하나씩 검토합니다. 그 백엔드가 함수를 지원하고 입력 그래프를 자신의 백엔드 타입으로 변환할 수 있으면 그 백엔드 함수를 호출합니다. 그렇지 않으면 다음 백엔드를 검토합니다.

이 과정에서 백엔드는 백엔드 인터페이스의 도우미 메서드를 통해 디스패처에 유용한 정보를 제공할 수 있습니다. 디스패처는 백엔드 메서드 `can_run`과 `should_run`을 사용해 백엔드 함수를 사용할지 결정합니다. 노드 수가 적으면 함수의 NetworkX 버전을 실행하는 편이 더 빠를 수 있습니다. 백엔드는 이런 방식으로 실행 여부에 대한 정보를 제공할 수 있습니다.

#### NetworkX로 대체하기

적절한 백엔드가 하나도 없으면 NetworkX 함수로 “대체(fall back)”합니다. 즉, 모든 입력 그래프의 백엔드를 결정하고, 모두 NetworkX 그래프이면 NetworkX 함수를 호출합니다. NetworkX 그래프가 아닌 것이 있으면 `fallback_to_nx` 구성이 설정되어 있지 않은 한 예외를 발생시킵니다. 설정되어 있으면 NetworkX 함수를 호출하기 전에 모든 그래프 타입을 NetworkX 그래프 타입으로 변환합니다.

#### 그래프를 변경하는 함수

그래프를 변경한다는 것을 나타내는 옵션으로 데코레이터가 적용된 함수는 백엔드를 자동으로 찾을 때 약간 다른 경로를 거칩니다. 이런 함수는 보통 그래프를 생성하거나, 속성을 추가하거나, 그래프 구조를 바꿉니다. `backend_priority.generators` 구성은 `backend_priority` 구성과 비슷하게 백엔드 이름의 리스트를 담습니다. 일치하는 백엔드를 찾는 과정은 비슷합니다. 백엔드를 찾으면 백엔드 함수를 호출하고 (NetworkX 그래프 대신) 백엔드 그래프를 반환합니다. 그런 다음 백엔드가 지원하는 모든 함수에서 이 백엔드 그래프를 사용할 수 있습니다. 또한 함수를 호출하기 전에 백엔드 그래프를 NetworkX 그래프로 변환하도록 `fallback_to_nx` 구성을 설정하면, 백엔드가 지원하지 않는 함수에도 사용할 수 있습니다.

#### 선택적 키워드 인수

백엔드는 백엔드 알고리즘의 여러 측면을 제어할 수 있도록 NetworkX 함수에 선택적 키워드 매개변수를 추가할 수 있습니다. 따라서 함수 시그니처를 NetworkX 함수 시그니처 이상으로 확장할 수 있습니다. 예를 들어 `parallel` 백엔드에는 사용할 CPU의 수를 지정하는 매개변수가 있을 수 있습니다. 이 매개변수는 함수 호출이 시작될 때 디스패치 데코레이터 코드가 수집하여 백엔드 함수를 호출할 때 사용합니다.

#### 기존 백엔드

NetworkX는 만들어진 모든 백엔드를 알지 못합니다. 사실 NetworkX 라이브러리는 백엔드가 존재한다는 사실을 몰라도 그 백엔드와 함께 동작할 수 있습니다. 백엔드 패키지가 `entry_point`를 만들고 올바른 인터페이스를 제공하기만 하면, 사용자가 위에서 설명한 세 가지 방법 중 하나로 요청할 때 호출됩니다. 일부 백엔드는 원활한 동작을 보장하기 위해 NetworkX 개발자와 협력해 왔습니다.

NetworkX의 현재 안정 릴리스에서 동작하는 것으로 알려진 사용 가능한 백엔드의 목록은 [백엔드](../backends.md) 절을 참고하세요.

### 내부 관찰과 로깅

내부 관찰(introspection) 기법은 디스패치와 백엔드 그래프 변환 동작을 알기 쉽게 하는 것을 목표로 합니다.

디스패치 장치가 무엇을 하는지 보는 주된 방법은 로깅을 활성화하는 것입니다. 지정한 백엔드가 사용되고 있는지 확인하는 데 도움이 됩니다. 다음과 같이 NetworkX의 백엔드 로거가 `sys.stderr`에 출력하도록 활성화할 수 있습니다:

```python
import logging
nxl = logging.getLogger("networkx")
nxl.addHandler(logging.StreamHandler())
nxl.setLevel(logging.DEBUG)
```

그리고 다음을 실행해 비활성화할 수 있습니다:

```python
nxl.setLevel(logging.CRITICAL)
```

Python의 로깅 기능에 대한 자세한 내용은 [`logging`](../../python/library/logging.md#module-logging "(in Python v3.15)")을 참고하세요.

`.backends` 어트리뷰트를 보면 특정 함수를 구현하는, 현재 설치된 모든 백엔드의 집합을 얻을 수 있습니다. 예:

```python
>>> nx.betweenness_centrality.backends
{'parallel'}
```

함수 docstring에도 그 함수를 지원하는 설치된 백엔드와 함께 백엔드별 참고 사항과 키워드 인수가 표시됩니다:

```python
>>> help(nx.betweenness_centrality)
...
Backends
--------
parallel : Parallel backend for NetworkX algorithms
  The parallel computation is implemented by dividing the nodes into chunks
  and computing betweenness centrality for each chunk concurrently.
...
```

NetworkX 문서 웹사이트의 함수 레퍼런스에도 NetworkX의 신뢰할 수 있는 백엔드에 대한 정보가 있습니다. 예는 [`all_pairs_bellman_ford_path_length()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_bellman_ford_path_length.html)를 참고하세요.

내부 관찰 기능은 현재 제한적이지만 개선하고 있습니다. 다음과 같은 질문에 더 쉽게 답할 수 있게 할 계획입니다.

- 무슨 일이 일어났는가(그리고 왜)?
- 무슨 일이 일어날 *것인가*(그리고 왜)?
- 시간은 (변환을 포함해) 어디에 쓰였는가?
- 캐시에는 무엇이 있으며 메모리를 얼마나 사용하는가?

투명성은 더 깊은 이해, 디버깅 가능성, 사용자 정의를 위해 필수적입니다. NetworkX 디스패치는 매우 유연하고 여러 백엔드와 세밀하게 조정된 구성을 사용하는 고급 워크플로를 지원할 수 있지만, 내부 관찰은 필요에 맞게 워크플로를 *언제* *어떻게* 발전시켜야 하는지 설명해 도움을 줄 수 있습니다. 내부 관찰을 개선하는 방법에 대한 제안이 있으면 [알려 주세요](https://github.com/networkx/networkx/issues/new)!

## 백엔드 개발자를 위한 문서

### 사용자 정의 백엔드 만들기

1. `BackendInterface` 객체 정의하기:

   `BackendInterface`가 클래스일 필요는 없다는 점에 유의하세요. 클래스의 인스턴스일 수도 있고 모듈일 수도 있습니다. 백엔드의 `BackendInterface` 객체에는 다음 메서드나 함수를 정의할 수 있습니다.

   1. 백엔드 디스패치가 동작하려면 `convert_from_nx`와 `convert_to_nx` 메서드 또는 함수가 필요합니다. `convert_from_nx`의 인수는 다음과 같습니다.

      - `G`: NetworkX 그래프
      - **`edge_attrs` : dict, 선택 사항**
          간선 속성이 `G`에 없을 때 간선 속성을 기본값으로 매핑하는 딕셔너리입니다. None이면 간선 속성을 변환하지 않으며 기본값은 1일 수 있습니다.
      - **`node_attrs`: dict, 선택 사항**
          노드 속성이 `G`에 없을 때 노드 속성을 기본값으로 매핑하는 딕셔너리입니다. None이면 노드 속성을 변환하지 않습니다.
      - **`preserve_edge_attrs` : bool**
          모든 간선 속성을 보존할지 여부입니다.
      - **`preserve_node_attrs` : bool**
          모든 노드 속성을 보존할지 여부입니다.
      - **`preserve_graph_attrs` : bool**
          모든 그래프 속성을 보존할지 여부입니다.
      - **`preserve_all_attrs` : bool**
          모든 그래프, 노드, 간선 속성을 보존할지 여부입니다.
      - **`name` : str**
          알고리즘의 이름입니다.
      - **`graph_name` : str**
          변환되는 그래프 인수의 이름입니다.
   2. **`can_run`(선택 사항):**
        백엔드가 알고리즘을 부분적으로만 구현한다면, 백엔드가 주어진 인수로 알고리즘을 실행할 수 있는지를 나타내는 True 또는 False를 반환하는 `can_run(name, args, kwargs)` 함수를 `BackendInterface` 객체에 정의할 수 있습니다. 불리언 대신 그 알고리즘을 실행할 수 없는 이유를 사용자에게 알리는 문자열 메시지를 반환할 수도 있습니다.
   3. **`should_run`(선택 사항):**
        백엔드는 `can_run`과 비슷하지만 백엔드를 *실행해야 하는지*에 답하는 `should_run(name, args, kwargs)`도 정의할 수 있습니다. `should_run`은 백엔드 그래프 변환을 수행할 때에만 실행됩니다. `can_run`과 마찬가지로 원래 인수를 받으므로 인수를 조사해 실행해야 하는지 결정할 수 있습니다. `can_run`은 `should_run`보다 먼저 실행되므로 `should_run`은 `can_run`이 True라고 가정해도 됩니다. 백엔드가 구현하지 않으면, 백엔드가 알고리즘을 구현하는 경우 `can_run`과 `should_run`이 항상 True를 반환한다고 가정합니다.
   4. **`on_start_tests`(선택 사항):**
        백엔드는 특별한 `on_start_tests(items)` 함수를 정의할 수 있습니다. 이 함수는 발견된 NetworkX 테스트의 리스트와 함께 호출됩니다. 각 항목은 테스트 객체이며, 백엔드가 그 테스트를 지원하지 않으면 `item.add_marker(pytest.mark.xfail(reason=...))`를 사용해 xfail로 표시할 수 있습니다.
2. 엔트리 포인트 추가하기

   NetworkX가 패키지를 발견할 수 있으려면, 패키지의 메타데이터에 [디스패치 객체를 가리키는 키](https://packaging.python.org/en/latest/guides/creating-and-discovering-plugins/#using-package-metadata)와 함께 [엔트리 포인트](https://packaging.python.org/en/latest/specifications/entry-points) `networkx.backends`를 등록해야 합니다. 예를 들어 `setuptools`로 백엔드 패키지를 관리한다면 [pyproject.toml 파일에 다음을 추가](https://setuptools.pypa.io/en/latest/userguide/entry_point.html)할 수 있습니다:

   ```python
   [project.entry-points."networkx.backends"]
   backend_name = "your_backend_interface_object"
   ```

   `backend_info` 엔트리 포인트도 추가할 수 있습니다. 이 엔트리 포인트는 모든 백엔드 정보를 반환하는 `get_info` 함수를 가리키며, 이 정보는 알고리즘 문서 페이지의 끝에 있는 “Additional Backend Implementation” 상자를 만드는 데 사용됩니다. `get_info` 함수는 백엔드 패키지를 임포트하지 않아야 한다는 점에 유의하세요.:

   ```python
   [project.entry-points."networkx.backend_info"]
   backend_name = "your_get_info_function"
   ```

   **`get_info`는 다음 키-값 쌍이 있는 딕셔너리를 반환해야 합니다.**
     - **`backend_name` : str 또는 None**
         `backend` kwarg에 전달하는 이름이며 유효한 Python 식별자여야 합니다.
     - **`project` : str 또는 None**
         백엔드 프로젝트의 이름입니다.
     - **`package` : str 또는 None**
         백엔드 패키지의 이름입니다.
     - **`url` : str 또는 None**
         백엔드의 코드베이스 또는 문서의 url이며, “Additional backend implementations” 절에서 `backend_name`에 하이퍼링크로 표시됩니다.
     - **`short_summary` : str 또는 None**
         “Additional backend implementations” 절에 표시되는 백엔드의 한 줄 요약입니다.
     - **`default_config` : dict**
         백엔드 구성 매개변수 이름을 기본값으로 매핑하는 딕셔너리입니다. networkx를 임포트할 때 설치된 모든 백엔드의 기본 구성을 자동으로 초기화하는 데 사용됩니다.

         더 보기

         [`Config`](configs.md#networkx.utils.configs.Config "networkx.utils.configs.Config")
     - **`functions` : dict 또는 None**
         함수 이름을 함수에 대한 정보의 딕셔너리로 매핑하는 딕셔너리입니다. 정보에는 다음 키가 포함될 수 있습니다.

         - `url`: str 또는 None. `function`의 소스 코드나 문서의 url입니다.
         - `additional_docs`: str 또는 None. 백엔드 함수의 구현에 대한 짧은 설명이나 참고 사항입니다.
         - `additional_parameters`: dict 또는 None. 추가 매개변수 헤더를 짧은 설명으로 매핑하는 딕셔너리입니다. 예:

           ```python
           "additional_parameters": {
               'param1 : str, function (default = "chunks")' : "...",
               'param2 : int' : "...",
           }
           ```

         이 키 중 하나라도 없으면 해당 정보는 NetworkX 문서 웹사이트의 “Additional backend implementations” 절에 표시되지 않습니다.

     백엔드의 문서는 백엔드가 NetworkX의 신뢰할 수 있는 백엔드이고 NetworkX 저장소의 `circleci/config.yml` 파일과 `github/workflows/deploy-docs.yml` 파일에 있을 때에만 공식 NetworkX 문서에 나타난다는 점에 유의하세요.
3. 백엔드 그래프 클래스 정의하기

   백엔드는 엔트리 포인트 이름이 문자열로 담긴 `__networkx_backend__` 어트리뷰트가 있는 객체를 만들어야 하며, 이 이름은 유효한 Python 식별자여야 합니다:

   ```python
   class BackendGraph:
       __networkx_backend__ = "backend_name"
       ...
   ```

   백엔드 그래프 객체는 `is_directed()` 메서드와 `is_multigraph()` 메서드도 구현해야 합니다. 이 메서드는 그래프의 타입을 나타내는 불리언 값을 반환합니다.

   - `is_directed()`는 그래프가 유향이면 True, 아니면 False를 반환해야 합니다.
   - `is_multigraph()`는 그래프가 노드 쌍 사이에 여러 (평행) 간선을 허용하면 True, 아니면 False를 반환해야 합니다.

   `@not_implemented_for` 데코레이터 같은 NetworkX 유틸리티는 이 메서드를 사용해 그래프가 특정 타입 제약 조건을 만족하는지 판별하고, 함수를 그 그래프 타입에 적용할 수 없으면 오류를 발생시킵니다.

   참고

   networkx의 `@not_implemented_for` 같은 데코레이터는 디스패치 전에 적용됩니다. 백엔드 구현은 그래프 타입 제약 조건이 이미 검증되었다고 가정할 수 있습니다.

   백엔드 그래프 인스턴스에는 캐싱을 활성화하기 위한 `G.__networkx_cache__` 딕셔너리가 있을 수 있으며, 적절한 때에 캐시를 비우도록 주의해야 합니다.

### 사용자 정의 백엔드 테스트하기

사용자 정의 백엔드를 테스트하려면 백엔드에서 NetworkX 테스트 모음을 실행하면 됩니다. 이는 사용자 정의 백엔드가 NetworkX의 API와 호환되는지도 확인해 줍니다. 다음 단계는 테스트를 실행하는 데 도움이 됩니다.

1. **백엔드 환경 변수 설정하기:**
     - `NETWORKX_TEST_BACKEND`: 이 변수를 백엔드의 `backend_name`으로 설정하면 NetworkX의 디스패치 장치가 `your_backend_interface_object.convert_from_nx(G, ...)` 함수를 사용해 일반 NetworkX `Graph`, `DiGraph`, `MultiGraph` 등을 백엔드의 해당 객체로 자동으로 변환합니다.
     - `NETWORKX_FALLBACK_TO_NX`(기본값=False): 이 변수를 [`True`](../../python/builtins/constants.md#True "(in Python v3.15)")로 설정하면 사용자 정의 백엔드가 구현하지 않은 알고리즘의 테스트에서 NetworkX `Graph`를 사용합니다. [`False`](../../python/builtins/constants.md#False "(in Python v3.15)")로 설정하면 사용자 정의 백엔드가 구현한 알고리즘의 테스트만 실행하고, 다른 알고리즘의 테스트는 `xfail`이 됩니다.
2. **테스트 실행하기:**
     다음 명령으로 사용자 정의 백엔드에 대한 NetworkX 테스트를 호출할 수 있습니다:

     ```python
     NETWORKX_TEST_BACKEND=<backend_name>
     NETWORKX_FALLBACK_TO_NX=True # or False
     pytest --pyargs networkx
     ```

### 테스트는 어떻게 실행되나요?

1. 백엔드 구현으로 디스패치할 때는 `_convert_and_call` 함수를 사용하고, 테스트할 때는 `_convert_and_call_for_tests` 함수를 사용합니다. 후자는 테스트 외에도 numpy 스칼라를 반환하는 함수를 확인하며, 그래프를 반환하는 함수에 대해서는 백엔드 구현과 networkx 구현을 실행한 다음 백엔드 그래프를 NetworkX 그래프로 변환해 비교하고 networkx 그래프를 반환합니다. 이는 (실용적인) 기술 부채로 볼 수 있습니다. 향후 이런 확인을 다른 것으로 대체할 수도 있습니다.
2. **테스트를 실행하는 동안의 변환:**
     - `<your_backend_interface_object>.convert_from_nx(G, ...)`를 사용해 NetworkX 그래프를 백엔드 그래프로 변환합니다.
     - 백엔드 그래프 객체를 알고리즘의 백엔드 구현에 전달합니다.
     - `<your_backend_interface_object>.convert_to_nx(result, ...)`를 사용해 결과를 NetworkX 테스트가 기대하는 형태로 다시 변환합니다.
     - nx_loopback의 경우 디스패치 메타데이터를 사용해 그래프를 복사합니다.
3. `NETWORKX_FALLBACK_TO_NX` 환경 변수가 `False`로 설정되어 있을 때, 백엔드가 구현하지 않은 디스패치 가능한 알고리즘은 `pytest.xfail`을 일으킵니다. 이는 명시적인 실패를 일으키지 않으면서 모든 테스트가 실행되고 있지는 않다는 것을 알려 줍니다.

|  |  |
| --- | --- |
| [`_dispatchable`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.backends._dispatchable.html)([func, name, graphs, ...]) | `func` 함수의 실행을 백엔드 구현으로 리디렉션하는 데 사용하는 데코레이터 함수입니다. |
