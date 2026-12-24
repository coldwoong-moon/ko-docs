<!-- 원문: https://docs.astral.sh/ruff/rules/unintentional-type-annotation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unintentional-type-annotation (B032)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.250">v0.0.250</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unintentional-type-annotation%27%20OR%20B032)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Funintentional_type_annotation.rs#L26" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

의도하지 않은 타입 어노테이션 사용을 검사합니다.

## 왜 나쁜가요?

대입(`=`) 대신 콜론(`:`)을 사용하는 것은 문법적으로 유효할 수 있지만, 첨자나 어트리뷰트 대입에서 사용했다면 거의 확실히 실수입니다.

## 예제

```python
a["b"]: 1
```

다음과 같이 고칩니다.

```python
a["b"] = 1
```
