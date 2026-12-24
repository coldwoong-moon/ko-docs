<!-- 원문: https://docs.astral.sh/ruff/rules/deprecated-abc-decorator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# deprecated-abc-decorator (UP051)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.21">0.15.21</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27deprecated-abc-decorator%27%20OR%20UP051)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fdeprecated_abc_decorator.rs#L55" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`abstractclassmethod`, `abstractstaticmethod`, `abstractproperty`의 사용을 검사합니다.

## 왜 나쁜가요?

이들은 Python 3.3부터 사용 중단되었으며 향후 Python 버전에서 제거될 것으로 예상됩니다.

## 예제

```python
import abc


class Foo(abc.ABC):
    @abc.abstractclassmethod
    def class_method(cls, arg1): ...

    @abc.abstractstaticmethod
    def static_method(arg1): ...

    @abc.abstractproperty
    def prop(self): ...
```

다음과 같이 고칩니다.

```python
import abc


class Foo(abc.ABC):
    @classmethod
    @abc.abstractmethod
    def class_method(cls, arg1): ...

    @staticmethod
    @abc.abstractmethod
    def static_method(arg1): ...

    @property
    @abc.abstractmethod
    def prop(self): ...
```
