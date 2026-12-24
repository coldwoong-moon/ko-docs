<!-- 원문: https://networkx.org/documentation/stable/developer/deprecations.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 사용 중단

## 정책

라이브러리의 동작을 변경해야 한다면 사용자에게 경고하기 위해 사용 중단 주기를 따라야 합니다.

다음의 경우에는 사용 중단 주기가 필요하지 *않습니다*.

- 새 함수를 추가하는 경우
- 함수 시그니처의 *끝*에 새 키워드 인수를 추가하는 경우
- 버그가 있는 동작을 수정하는 경우

*호환성을 깨는 모든 API 변경*에는 사용 중단 주기가 필요합니다. 이는 같은 인수로 호출한 함수가 변경 후 다른 결과를 반환하게 되는 변경을 의미합니다. 여기에는 다음이 포함됩니다.

- 인수나 키워드 인수의 순서를 변경하는 것
- 함수에 인수나 키워드 인수를 추가하는 것
- 함수, 클래스, 메서드 등의 이름을 변경하는 것
- 함수, 클래스 등을 다른 모듈로 옮기는 것
- 함수 인수의 기본값을 변경하는 것

보통 우리의 정책은 두 번의 마이너 릴리스에 걸쳐 사용 중단 주기를 두는 것입니다(예: 2.3에서 사용 중단 경고가 나타났다면 그 기능은 2.5에서 제거해야 합니다). 메이저 릴리스에서는 보통 모든 사용 중단에 최소한 1개 릴리스의 사용 중단 주기가 있어야 합니다(예: 2.5 다음에 3.0이 나온다면 3.0에서 제거되는 모든 기능은 2.5에서 사용 중단되어야 합니다).

메이저 및 마이너 릴리스에 대한 이 1개 및 2개 릴리스 사용 중단 주기는 엄격한 규칙이 아니며, 경우에 따라 타당한 이유가 있으면(예를 들어 변경을 감지할 수 없거나, 함수 전체를 옮기거나 삭제하는 경우) 개발자들이 다른 절차에 합의할 수 있다는 점에 유의하세요.

## 절차

함수를 사용 중단하도록 설정하려면 다음과 같이 합니다.

- 사용 중단 경고를 사용해 사용자에게 경고합니다. 예를 들면 다음과 같습니다:

  ```python
  msg = "curly_hair is deprecated and will be removed in v3.0. Use sum() instead."
  warnings.warn(msg, DeprecationWarning)
  ```
- `networkx/conftest.py`에 경고 필터를 추가합니다:

  ```python
  warnings.filterwarnings(
      "ignore", category=DeprecationWarning, message=<start of message>
  )
  ```
- 팀이 앞으로 사용 중단된 기능을 제거하도록 `doc/developer/deprecations.rst`에 알림을 추가합니다. 예를 들면 다음과 같습니다.

  ```rst
  * In ``utils/misc.py`` remove ``generate_unique_node`` and related tests.
  ```

참고

리뷰어에게: 병합 메시지에 변경 사항에 대한 간단한 설명이 있는지 확인하고, PR이 이슈를 해결한다면 예를 들어 “Closes #123”을 추가하세요. 여기서 123은 이슈 번호입니다.

## 할 일

사용 중단된 코드를 제거한 뒤에는 `networkx/conftest.py`를 꼭 검토하세요.

### 버전 3.8

- `networkx.generators.expanders`에서 `maybe_regular_expander`를 제거합니다.
- `algorithms/approximation/steinertree.py`에서 `metric_closure`와 관련 테스트를 제거합니다.

### 버전 3.9

- `networkx.algorithms.traversal.breadth_first_searcph`에서 `bfs_predecessors`를 제거합니다.
- `networkx.readwrite`에서 `p2g` 모듈을 제거합니다.
