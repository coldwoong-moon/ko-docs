<!-- 원문: https://docs.astral.sh/ruff/rules/starmap-zip/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# starmap-zip (RUF058)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27starmap-zip%27%20OR%20RUF058)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fstarmap_zip.rs#L45" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

두 번째 인수가 `zip` 호출인 `itertools.starmap` 호출을 검사합니다.

## 왜 나쁜가요?

나중에 `starmap` 안에서 언패킹하기 위해서만 이터러블을 `zip`으로 묶는 것은 불필요합니다. 이러한 경우에는 `map()`을 대신 사용해야 합니다.

## 예제

```python
from itertools import starmap


starmap(func, zip(a, b))
starmap(func, zip(a, b, strict=True))
```

다음과 같이 고칩니다.

```python
map(func, a, b)
map(func, a, b, strict=True)  # 3.14+
```

## 수정 안전성

수정을 적용할 때 삭제될 주석이 `starmap` 또는 `zip` 표현식에 포함되어 있으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 그렇지 않으면 수정을 안전하게 적용할 수 있습니다.

## 수정 제공 여부

`map`의 내장 바인딩이 가려진 경우 이 규칙은 진단을 내보내지만 수정은 제안하지 않습니다.
