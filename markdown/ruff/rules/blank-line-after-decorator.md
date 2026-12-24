<!-- 원문: https://docs.astral.sh/ruff/rules/blank-line-after-decorator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# blank-line-after-decorator (E304)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.2">v0.2.2</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27blank-line-after-decorator%27%20OR%20E304)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fblank_lines.rs#L234" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

함수 데코레이터 뒤의 불필요한 빈 줄을 검사합니다.

## 왜 나쁜가요?

데코레이터와 데코레이터가 적용되는 객체 사이에는 빈 줄이 없어야 합니다.

## 예제

```python
class User(object):

    @property

    def name(self):
        pass
```

다음과 같이 고칩니다.

```python
class User(object):

    @property
    def name(self):
        pass
```

## 참고 자료

- [PEP 8: 빈 줄](https://peps.python.org/pep-0008/#blank-lines)
- [Flake 8 규칙](https://www.flake8rules.com/rules/E304.html)
