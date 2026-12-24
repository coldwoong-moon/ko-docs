<!-- 원문: https://docs.astral.sh/ruff/rules/single-string-slots/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# single-string-slots (PLC0205)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.276">v0.0.276</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27single-string-slots%27%20OR%20PLC0205)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fsingle_string_slots.rs#L51" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`__slots__`에 단일 문자열을 대입하는지 검사합니다.

## 왜 나쁜가요?

Python에서 `__slots__` 어트리뷰트를 사용하면 클래스가 가질 수 있는 어트리뷰트(인스턴스 변수)를 명시적으로 정의할 수 있습니다. 기본적으로 Python은 객체의 어트리뷰트를 저장하는 데 딕셔너리를 사용하며, 이는 어느 정도의 메모리 오버헤드를 발생시킵니다. 하지만 `__slots__`가 정의되어 있으면 Python은 더 간결한 내부 구조를 사용하여 객체의 어트리뷰트를 저장하므로 메모리가 절약됩니다.

`__slots__`에는 모든 문자열 이터러블(가장 일반적으로는 문자열의 `tuple`)을 대입할 수 있습니다. `__slots__`에 문자열을 대입하면 어트리뷰트 이름의 이터러블이 아니라 하나의 어트리뷰트 이름으로 해석됩니다. `__slots__` 값을 순회하는 사용자는 어트리뷰트의 시퀀스를 순회한다고 예상하지만 실제로는 문자열의 문자를 순회하게 되므로 혼란을 일으킬 수 있습니다.

`__slots__`에 단일 문자열 어트리뷰트를 사용하려면 문자열을 `tuple` 같은 이터러블 컨테이너 타입으로 감싸세요.

## 예제

```python
class Person:
    __slots__: str = "name"

    def __init__(self, name: str) -> None:
        self.name = name
```

다음과 같이 고칩니다.

```python
class Person:
    __slots__: tuple[str, ...] = ("name",)

    def __init__(self, name: str) -> None:
        self.name = name
```

## 참고 자료

- [Python 문서: `__slots__`](https://docs.python.org/3/reference/datamodel.html#slots)
