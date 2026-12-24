<!-- 원문: https://docs.astral.sh/ruff/rules/non-ascii-import-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-ascii-import-name (PLC2403)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-ascii-import-name%27%20OR%20PLC2403)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnon_ascii_module_import.rs#L33" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

임포트 문에서 ASCII가 아닌 문자를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

임포트 문에 ASCII가 아닌 문자를 사용하면 혼란과 호환성 문제가 발생할 수 있습니다([PEP 672] 참고).

## 예제

```python
import bár
```

다음과 같이 고칩니다.

```python
import bar
```

모듈이 서드파티 모듈이라면 ASCII로만 된 별칭을 사용하세요.

```python
import bár as bar
```

[pep 672]: https://peps.python.org/pep-0672/
