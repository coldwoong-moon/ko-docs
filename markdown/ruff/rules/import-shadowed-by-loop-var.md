<!-- 원문: https://docs.astral.sh/ruff/rules/import-shadowed-by-loop-var/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# import-shadowed-by-loop-var (F402)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.44">v0.0.44</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27import-shadowed-by-loop-var%27%20OR%20F402)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fimports.rs#L37" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

루프 변수가 가리는 임포트 바인딩을 검사합니다.

## 왜 나쁜가요?

루프 변수로 임포트를 가리면 임포트된 바인딩의 정체가 더 이상 분명하지 않으므로 코드를 읽고 추론하기가 더 어려워집니다. 또한 루프 변수를 임포트된 바인딩으로 사용하려는 의도였을 가능성은 낮으므로 실수를 나타내는 경우가 많습니다.

루프 변수에 다른 이름을 사용하는 것을 고려하세요.

## 예제

```python
from os import path

for path in files:
    print(path)
```

다음과 같이 고칩니다.

```python
from os import path


for filename in files:
    print(filename)
```
