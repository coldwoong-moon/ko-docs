<!-- 원문: https://docs.astral.sh/ruff/rules/dict-index-missing-items/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# dict-index-missing-items (PLC0206)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27dict-index-missing-items%27%20OR%20PLC0206)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fdict_index_missing_items.rs#L50" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`.items()`를 사용하는 대신 명시적 인덱싱으로 딕셔너리 값을 추출하는 딕셔너리 순회를 검사합니다.

## 왜 나쁜가요?

`.items()`로 딕셔너리를 순회하는 것이 키로 값을 추출하는 것보다 의미가 더 명확하고 효율적입니다.

## 예제

```python
ORCHESTRA = {
    "violin": "strings",
    "oboe": "woodwind",
    "tuba": "brass",
    "gong": "percussion",
}

for instrument in ORCHESTRA:
    print(f"{instrument}: {ORCHESTRA[instrument]}")
```

다음과 같이 고칩니다.

```python
ORCHESTRA = {
    "violin": "strings",
    "oboe": "woodwind",
    "tuba": "brass",
    "gong": "percussion",
}

for instrument, section in ORCHESTRA.items():
    print(f"{instrument}: {section}")
```
