<!-- 원문: https://docs.astral.sh/ruff/rules/non-slot-assignment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-slot-assignment (PLE0237)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.15">v0.1.15</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-slot-assignment%27%20OR%20PLE0237)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnon_slot_assignment.rs#L50" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`__slots__`에 정의되지 않은 어트리뷰트에 대한 할당을 검사합니다.

## 왜 나쁜가요?

`__slots__`를 사용하면 지정된 어트리뷰트만 허용됩니다. `__slots__`에 정의되지 않은 어트리뷰트에 할당하려고 하면 런타임에 `AttributeError`가 발생합니다.

## 알려진 문제

이 규칙은 슈퍼클래스의 `__slots__` 구현을 탐지할 수 없으므로, (최대한) `object`만 상속하는 클래스로 분석을 제한합니다.

## 예제

```python
class Student:
    __slots__ = ("name",)

    def __init__(self, name, surname):
        self.name = name
        self.surname = surname  # [assigning-non-slot]
        self.setup()

    def setup(self):
        pass
```

다음과 같이 고칩니다.

```python
class Student:
    __slots__ = ("name", "surname")

    def __init__(self, name, surname):
        self.name = name
        self.surname = surname
        self.setup()

    def setup(self):
        pass
```
