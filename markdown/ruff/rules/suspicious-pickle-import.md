<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-pickle-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-pickle-import (S403)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.12">v0.1.12</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-pickle-import%27%20OR%20S403)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_imports.rs#L83" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`pickle`, `cPickle`, `dill`, `shelve` 모듈의 임포트를 검사합니다.

## 왜 나쁜가요?

언피클링하는 동안 임의 코드를 실행하는 악의적인 pickle 데이터를 만들 수 있습니다. 이러한 모듈과 관련하여 발생할 수 있는 보안 영향을 고려하세요.

## 예제

```python
import pickle
```

## 참고 자료

- [Python 문서: `pickle` - Python 객체 직렬화](https://docs.python.org/3/library/pickle.html)
