<!-- 원문: https://docs.astral.sh/ruff/rules/deprecated-c-element-tree/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# deprecated-c-element-tree (UP023)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.199">v0.0.199</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27deprecated-c-element-tree%27%20OR%20UP023)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fdeprecated_c_element_tree.rs#L28" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`xml.etree.cElementTree` 모듈의 사용을 검사합니다.

## 왜 나쁜가요?

Python 3.3에서 `xml.etree.cElementTree`는 `xml.etree.ElementTree`로 대체되면서 사용 중단되었습니다.

## 예제

```python
from xml.etree import cElementTree as ET
```

다음과 같이 고칩니다.

```python
from xml.etree import ElementTree as ET
```

## 참고 자료

- [Python 문서: `xml.etree.ElementTree`](https://docs.python.org/3/library/xml.etree.elementtree.html)
