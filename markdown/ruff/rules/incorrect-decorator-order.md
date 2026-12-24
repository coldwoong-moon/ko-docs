<!-- 원문: https://docs.astral.sh/ruff/rules/incorrect-decorator-order/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# incorrect-decorator-order (RUF074)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.14">0.15.14</a>부터) ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27incorrect-decorator-order%27%20OR%20RUF074)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fincorrect_decorator_order.rs#L47" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

함수와 메서드에 적용된 데코레이터의 잘못된 순서를 검사합니다.

## 왜 나쁜가요?

데코레이터는 아래에서 위로 적용됩니다. 특정 데코레이터 조합은 잘못된 순서로 배치하면 런타임 오류나 드러나지 않는 잘못된 동작을 일으킵니다. 예를 들어 `@abstractmethod`를 `@property`, `@classmethod` 또는 `@staticmethod`와 함께 사용할 때는 가장 안쪽(맨 아래) 데코레이터여야 합니다.

## 예제

```python
from abc import abstractmethod


class Foo:
    @abstractmethod
    @property
    def bar(self): ...
```

다음과 같이 고칩니다.

```python
from abc import abstractmethod


class Foo:
    @property
    @abstractmethod
    def bar(self): ...
```

## 참고 자료

- [Python 문서: `abc.abstractmethod`](https://docs.python.org/3/library/abc.html#abc.abstractmethod)
- [Python 문서: `contextlib.contextmanager`](https://docs.python.org/3/library/contextlib.html#contextlib.contextmanager)
