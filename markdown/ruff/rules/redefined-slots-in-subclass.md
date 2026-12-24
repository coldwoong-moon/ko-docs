<!-- 원문: https://docs.astral.sh/ruff/rules/redefined-slots-in-subclass/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redefined-slots-in-subclass (PLW0244)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.3">0.9.3</a>부터) ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redefined-slots-in-subclass%27%20OR%20PLW0244)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fredefined_slots_in_subclass.rs#L41" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

서브클래스에서 재정의된 슬롯을 검사합니다.

## 왜 나쁜가요?

클래스가 기반 클래스에도 정의된 슬롯을 정의하면, 기반 클래스의 슬롯으로 정의된 인스턴스 변수에 접근할 수 없게 됩니다(기반 클래스에서 디스크립터를 직접 가져오는 경우는 예외).

## 예제

```python
class Base:
    __slots__ = ("a", "b")


class Subclass(Base):
    __slots__ = ("a", "d")  # slot "a" redefined
```

다음과 같이 고칩니다.

```python
class Base:
    __slots__ = ("a", "b")


class Subclass(Base):
    __slots__ = "d"
```
