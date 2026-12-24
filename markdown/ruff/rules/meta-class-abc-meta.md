<!-- 원문: https://docs.astral.sh/ruff/rules/meta-class-abc-meta/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# meta-class-abc-meta (FURB180)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27meta-class-abc-meta%27%20OR%20FURB180)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fmetaclass_abcmeta.rs#L54" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

추상 기반 클래스(ABC)를 정의하는 데 `metaclass=abc.ABCMeta`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

추상 기반 클래스를 정의할 때는 `class C(metaclass=abc.ABCMeta): ...` 대신 `class C(ABC): ...`를 사용하세요. `ABC` 래퍼 클래스를 상속하는 것은 `metaclass=abc.ABCMeta`를 설정하는 것과 의미가 동일하지만 더 간결합니다.

## 예제

```python
import abc


class C(metaclass=abc.ABCMeta):
    pass
```

다음과 같이 고칩니다.

```python
import abc


class C(abc.ABC):
    pass
```

## 수정 안전성

클래스에 기반 클래스가 있으면 이 규칙의 수정은 안전하지 않습니다. 기반 클래스가 클래스의 다른 기반 클래스를 검증하거나(예: `typing.Protocol`이 이렇게 합니다) 기반 클래스가 더 추가될 때 런타임 동작이 달라질 수 있기 때문입니다. 클래스의 인수 목록에 삭제될 수 있는 주석이 있는 경우에도 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `abc.ABC`](https://docs.python.org/3/library/abc.html#abc.ABC)
- [Python 문서: `abc.ABCMeta`](https://docs.python.org/3/library/abc.html#abc.ABCMeta)
