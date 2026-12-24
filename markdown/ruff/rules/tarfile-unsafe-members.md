<!-- 원문: https://docs.astral.sh/ruff/rules/tarfile-unsafe-members/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# tarfile-unsafe-members (S202)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27tarfile-unsafe-members%27%20OR%20S202)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Ftarfile_unsafe_members.rs#L41" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`tarfile.extractall` 사용을 검사합니다.

## 왜 나쁜가요?

신뢰할 수 없는 출처의 아카이브를 사전 검사 없이 추출하는 것은 보안 위험입니다. 악의적으로 조작된 아카이브에는 대상 디렉터리 밖에 기록되는 파일이 포함될 수 있기 때문입니다. 예를 들어 아카이브에 절대 경로(예: `/etc/passwd`)나 부모 디렉터리 참조가 있는 상대 경로(예: `../etc/passwd`)의 파일이 포함될 수 있습니다.

Python 3.12 이상에서는 `filter='data'`를 사용하여 가장 위험한 보안 문제를 막으세요([PEP 706] 참고). 이전 버전에서는 `members` 인수를 아카이브 멤버 가운데 신뢰할 수 있는 부분 집합으로 설정하세요.

## 예제

```python
import tarfile
import tempfile

tar = tarfile.open(filename)
tar.extractall(path=tempfile.mkdtemp())
tar.close()
```

## 참고 자료

- [Common Weakness Enumeration: CWE-22](https://cwe.mitre.org/data/definitions/22.html)
- [Python 문서: `TarFile.extractall`](https://docs.python.org/3/library/tarfile.html#tarfile.TarFile.extractall)
- [Python 문서: 추출 필터](https://docs.python.org/3/library/tarfile.html#tarfile-extraction-filter)

[pep 706]: https://peps.python.org/pep-0706/#backporting-forward-compatibility
