<!-- 원문: https://docs.astral.sh/ruff/rules/hardcoded-string-charset/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# hardcoded-string-charset (FURB156)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.7.0">0.7.0</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27hardcoded-string-charset%27%20OR%20FURB156)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fhardcoded_string_charset.rs#L32" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

Python string 모듈에 정의되어 있는 문자 집합을 하드코딩하여 사용하는 것을 검사합니다.

## 왜 나쁜가요?

표준 라이브러리의 이름 있는 문자 집합을 사용하면 가독성이 더 좋고 오류가 발생할 가능성이 낮습니다.

## 예제

```python
x = "0123456789"
y in "abcdefghijklmnopqrstuvwxyz"
```

다음과 같이 고칩니다.

```python
import string

x = string.digits
y in string.ascii_lowercase
```

## 참고 자료

- [Python 문서: 문자열 상수](https://docs.python.org/3/library/string.html#string-constants)
