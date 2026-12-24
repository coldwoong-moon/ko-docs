<!-- 원문: https://docs.astral.sh/ruff/rules/unsafe-yaml-load/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unsafe-yaml-load (S506)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.212">v0.0.212</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unsafe-yaml-load%27%20OR%20S506)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Funsafe_yaml_load.rs#L40" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`yaml.load` 함수의 사용을 검사합니다.

## 왜 나쁜가요?

`yaml.load`는 임의의 Python 객체 생성을 허용하고 이를 이용해 임의 코드를 실행할 수 있으므로, 신뢰할 수 없는 YAML 파일에 `yaml.load` 함수를 실행하는 것은 안전하지 않습니다.

대신 정수나 리스트 같은 단순한 Python 객체의 생성은 허용하지만 함수나 클래스 같은 더 복잡한 객체의 생성은 금지하는 `yaml.safe_load`를 사용하는 것을 고려하세요.

## 예제

```python
import yaml

yaml.load(untrusted_yaml)
```

다음과 같이 고칩니다.

```python
import yaml

yaml.safe_load(untrusted_yaml)
```

## 참고 자료

- [PyYAML 문서: Loading YAML](https://pyyaml.org/wiki/PyYAMLDocumentation)
- [Common Weakness Enumeration: CWE-20](https://cwe.mitre.org/data/definitions/20.html)
