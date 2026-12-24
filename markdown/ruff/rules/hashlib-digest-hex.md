<!-- 원문: https://docs.astral.sh/ruff/rules/hashlib-digest-hex/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# hashlib-digest-hex (FURB181)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27hashlib-digest-hex%27%20OR%20FURB181)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fhashlib_digest_hex.rs#L38" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`sha512`와 같은 hashlib 해시에 `.digest().hex()`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

해시에서 16진수 다이제스트를 생성할 때는 `.digest()`를 호출한 다음 `.hex()`를 호출하는 것보다 `.hexdigest()` 메서드를 사용하는 것이 좋습니다. 그편이 더 간결하고 읽기 쉽기 때문입니다.

## 예제

```python
from hashlib import sha512

hashed = sha512(b"some data").digest().hex()
```

다음과 같이 고칩니다.

```python
from hashlib import sha512

hashed = sha512(b"some data").hexdigest()
```

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `hashlib`](https://docs.python.org/3/library/hashlib.html)
