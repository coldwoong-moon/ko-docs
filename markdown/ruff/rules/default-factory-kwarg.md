<!-- 원문: https://docs.astral.sh/ruff/rules/default-factory-kwarg/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# default-factory-kwarg (RUF026)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27default-factory-kwarg%27%20OR%20RUF026)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fdefault_factory_kwarg.rs#L59" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`defaultdict`를 초기화할 때 `default_factory`를 키워드 인수로 잘못 사용하는지 검사합니다.

## 왜 나쁜가요?

`defaultdict` 생성자는 첫 번째 인수로 콜러블을 받습니다. 예를 들어 `defaultdict(int)`나 `defaultdict(list)`처럼 `int`나 `list`로 `defaultdict`를 초기화하여, 키가 없을 때 각각 `0`이나 `[]`를 반환하는 딕셔너리를 만드는 것이 일반적입니다.

`defaultdict`에 대한 모든 키워드 인수는 딕셔너리의 초기 항목으로 해석되므로 기본 팩토리는 *반드시* 위치 인수로 제공해야 합니다. 예를 들어 `defaultdict(foo=1, bar=2)`는 `{"foo": 1, "bar": 2}`를 초기 항목으로 갖는 딕셔너리를 만듭니다.

따라서 `defaultdict(default_factory=list)`는 키가 없을 때 `[]`를 반환하는 딕셔너리가 아니라 `{"default_factory": list}`를 초기 항목으로 갖는 딕셔너리를 만듭니다. `default_factory` 키워드 인수를 지정하는 것은 거의 항상 실수이며, 타입 검사기가 안정적으로 감지할 수 없는 실수입니다.

## 수정 안전성

`default_factory`를 키워드 인수에서 위치 인수로 변환하면 키워드 인수가 잘못 사용된 경우라도 코드의 동작이 바뀌므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 예제

```python
from collections import defaultdict

defaultdict(default_factory=int)
defaultdict(default_factory=list)
```

다음과 같이 고칩니다.

```python
from collections import defaultdict

defaultdict(int)
defaultdict(list)
```
