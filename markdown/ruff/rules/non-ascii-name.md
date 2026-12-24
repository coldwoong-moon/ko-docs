<!-- 원문: https://docs.astral.sh/ruff/rules/non-ascii-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-ascii-name (PLC2401)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-ascii-name%27%20OR%20PLC2401)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnon_ascii_name.rs#L29" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

변수 이름에서 ASCII가 아닌 문자를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

변수 이름에 ASCII가 아닌 문자를 사용하면 혼란과 호환성 문제가 발생할 수 있습니다([PEP 672] 참고).

## 예제

```python
ápple_count: int
```

다음과 같이 고칩니다.

```python
apple_count: int
```

[pep 672]: https://peps.python.org/pep-0672/
