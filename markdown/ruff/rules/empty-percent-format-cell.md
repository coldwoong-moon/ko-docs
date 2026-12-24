<!-- 원문: https://docs.astral.sh/ruff/rules/empty-percent-format-cell/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# empty-percent-format-cell

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.7">0.17.7</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27empty-percent-format-cell%27)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fempty_percent_format_cell.rs#L70" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

빈 셀을 시작하는, 제목 없는 `# %%` 셀 구분자를 검사합니다.

## 왜 나쁜가요?

VS Code, PyCharm, Spyder 같은 편집기와 Jupytext 같은 도구는 Python 파일의 `# %%` 주석을 노트북 셀 구분자("percent 형식")로 취급합니다. 뒤에 빈 줄만 있는 구분자는 코드를 전혀 분리하지 않으면서 노트북에 빈 셀을 추가합니다. 보통 셀의 코드를 옮기거나 삭제하고 남은 것입니다.

VS Code는 마지막 셀을 실행할 때 파일 끝에 빈 셀을 추가하고, Jupytext 같은 도구는 구분자가 있는 파일만 percent 형식의 노트북으로 읽으므로, 파일의 마지막 구분자는 표시되지 않습니다. `# %% Results`나 `# %% # Results`처럼 제목이 있는 빈 셀도 섹션 제목 역할을 할 수 있으므로 표시되지 않습니다. `# %%  # noqa`나 `# %%  # ruff: ignore[empty-percent-format-cell]`처럼 `%%` 뒤에 오는 억제 주석은 제목이 아닙니다.

다른 어떤 주석이 셀 구분자인지에 대해서는 편집기마다 의견이 다르므로, 이 규칙은 모든 편집기가 받아들이는 표기인 줄 시작의 `# %%`와 `#%%`(뒤에 공백이나 줄 끝이 오는 경우)만 구분자로 취급합니다. 들여쓴 `# %%`, `#   %%`, Jupytext가 주석 처리된 셀 매직에 쓰는 `# %%time` 같은 다른 주석은 셀 내용으로 취급합니다.

## 알려진 문제

이 규칙은 `# %%` 주석이 셀 구분자로 의도된 것인지 알 수 없습니다. 주석 블록에 포함된 Mermaid 다이어그램의 주석 표시처럼 다른 언어도 주석에 `%%`를 사용하며, 이 규칙은 그러한 줄도 구분자로 취급합니다. 이 규칙이 `pedantic`인 이유가 바로 이것입니다.

## 수정 안전성

제거되는 구분자 뒤에 `# %%  # ruff: noqa: F401` 같은 억제 주석이 있으면, 이를 제거할 때 보고되는 진단이 바뀔 수 있으므로 이 수정은 안전하지 않습니다. 또한 `# %% Encoding: categorical variables`처럼 인코딩 선언처럼 보이는 주석을 파일의 첫 두 줄로 옮기게 되는 경우에도, Python이 이를 파일의 인코딩으로 읽으므로 수정이 안전하지 않습니다.

## 예제

```python
data = load()


# %%


# %% Plot
plot(data)
```

다음과 같이 고칩니다.

```python
data = load()


# %% Plot
plot(data)
```

## 참고 자료

- [VS Code: Jupyter 코드 셀](https://code.visualstudio.com/docs/python/jupyter-support-py#_jupyter-code-cells)
- [Jupytext: percent 형식](https://jupytext.org/formats/scripts/#the-percent-format)
