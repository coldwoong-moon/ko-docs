<!-- 원문: https://docs.astral.sh/ruff/rules/reuse-of-groupby-generator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# reuse-of-groupby-generator (B031)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.260">v0.0.260</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27reuse-of-groupby-generator%27%20OR%20B031)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Freuse_of_groupby_generator.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

`itertools.groupby()`가 반환한 제너레이터를 여러 번 사용하는지 검사합니다.

## 왜 나쁜가요?

제너레이터를 두 번 이상 사용하면 두 번째 사용에서는 아무 일도 하지 않습니다. 나중에 해당 데이터가 필요하면 리스트로 저장해야 합니다.

## 예:

```python
import itertools

for name, group in itertools.groupby(data):
    for _ in range(5):
        do_something_with_the_group(group)
```

다음과 같이 고칩니다.

```python
import itertools

for name, group in itertools.groupby(data):
    values = list(group)
    for _ in range(5):
        do_something_with_the_group(values)
```
