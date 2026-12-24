<!-- 원문: https://docs.astral.sh/ruff/rules/deprecated-unittest-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# deprecated-unittest-alias (UP005)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27deprecated-unittest-alias%27%20OR%20UP005)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fdeprecated_unittest_alias.rs#L42" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`unittest` 모듈에서 사용 중단된 메서드의 사용을 검사합니다.

## 왜 나쁜가요?

`unittest` 모듈의 일부 메서드에는 사용 중단된 별칭이 있습니다. 사용 중단된 별칭은 Python 3.12에서 제거되었습니다. 별칭 대신 사용 중단되지 않은 대응 메서드를 사용하세요.

## 예제

```python
from unittest import TestCase


class SomeTest(TestCase):
    def test_something(self):
        self.assertEquals(1, 1)
```

다음과 같이 고칩니다.

```python
from unittest import TestCase


class SomeTest(TestCase):
    def test_something(self):
        self.assertEqual(1, 1)
```

## 참고 자료

- [Python 3.11 문서: 사용 중단된 별칭](https://docs.python.org/3.11/library/unittest.html#deprecated-aliases)
