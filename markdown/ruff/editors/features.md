<!-- 원문: https://docs.astral.sh/ruff/editors/features/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 기능

이 섹션에서는 Ruff 언어 서버가 제공하는 기능을 자세히 설명합니다.

## 진단 강조 표시

서버는 Python 코드에 대한 진단을 실시간으로 제공합니다.

<img
src="https://astral.sh/static/GIF/v0.4.5/violation_hx.gif"
alt="Editing a file in Helix"
/>

## 동적 구성

작업 공간에서 `pyproject.toml`, `ruff.toml`, `.ruff.toml` 중 어떤 구성 파일이든 변경되면 서버가 진단을 동적으로 새로 고칩니다.

서버는 이런 파일의 변경을 감지하기 위해 편집기의 파일 감시 기능에 의존합니다. 편집기가 파일 감시를 지원하지 않으면 서버는 구성 파일의
변경을 감지할 수 없으므로 진단을 새로 고치지 않습니다.

<img
src="https://astral.sh/static/GIF/v0.4.5/config_reload_vscode.gif"
alt="Editing a `pyproject.toml` configuration file in VS Code"
/>

## 형식 지정

서버는 Python 문서 전체나 특정 줄 범위의 형식을 지정할 수 있습니다.

VS Code 확장은 문서 전체의 형식을 지정하는 `Ruff: Format Document` 명령을 제공합니다. VS Code에서 범위 형식 지정은 줄 범위를
선택하고 마우스 오른쪽 버튼을 클릭한 다음 컨텍스트 메뉴에서 `Format Selection`을 선택하여 실행할 수 있습니다.

<img
src="https://astral.sh/static/GIF/v0.4.5/format_vscode.gif"
alt="Formatting a document in VS Code"
/>

### Markdown 코드 블록

Ruff 포매터는 Markdown 파일 안의 Python 코드 블록 형식도 지정할 수 있습니다. Ruff VS Code 확장은 Markdown 파일에 대해
`Format Document` 명령을 제공하며, 일반 Python 파일에 사용하는 것과 같은 설정으로 코드 블록의 형식을 지정합니다.

Ruff는 Markdown 파일의 다른 부분의 형식은 지정하지 않습니다. 다른 Markdown 형식 지정 확장과 함께 Ruff 형식 지정을 사용하려면 VS
Code에서 그중 하나를 기본값으로 설정하고, 다른 포매터는 `Format Document With...`(또는 `Ruff: Format document`) 명령으로 직접
따로 실행해야 합니다.

VS Code에서 Ruff를 Markdown 파일의 기본 포매터로 설정하려면 `settings.json`에 다음을 추가하세요.

```json
{
  "[markdown]": {
    "editor.defaultFormatter": "charliermarsh.ruff"
  }
}
```

Ruff는 Markdown 파일의 범위 형식 지정을 지원하지 않으므로, 저장 시 형식 지정을 활성화했다면 다음도 지정해야 할 수 있습니다.

```json
{
  "[markdown]": {
    "editor.formatOnSave": true,
    "editor.formatOnSaveMode": "file"
  }
}
```

자세한 내용은 [포매터 문서](https://docs.astral.sh/ruff/formatter/#markdown-code-formatting)를 참고하세요.

## 코드 액션

코드 액션은 코드의 문제를 수정하는 데 도움이 되는 상황별 제안입니다. 보통 단축키나 편집기의 전구 아이콘을 클릭하여 실행합니다. Ruff
언어 서버는 다음 코드 액션을 제공합니다.

- 수정이 있는 진단에 빠른 수정을 적용합니다(예: 사용되지 않는 임포트 제거).
- `# noqa` 주석으로 진단을 무시합니다.
- 문서에서 사용할 수 있는 모든 빠른 수정을 적용합니다.
- 문서의 임포트를 정리합니다.

<img
src="https://astral.sh/static/GIF/v0.4.5/code_action_hx.gif"
alt="Applying a quick fix in Helix"
/>

저장할 때 이런 액션을 실행할 수도 있습니다. 예를 들어 VS Code에서 저장할 때 모든 문제를 수정하고 임포트를 정리하려면
`settings.json`에 다음을 추가하세요.

```json
{
  "[python]": {
    "editor.codeActionsOnSave": {
      "source.fixAll.ruff": "explicit",
      "source.organizeImports.ruff": "explicit"
    }
  }
}
```

### 수정의 안전성

Ruff의 자동 수정에는 "안전함"과 "안전하지 않음"이라는 레이블이 붙습니다. 기본적으로 "Fix all" 액션은 안전하지 않은 수정을 적용하지
않습니다. 하지만 안전하지 않은 수정은 "Quick fix" 액션으로 직접 적용할 수 있습니다. Ruff 구성 파일에 `unsafe-fixes = true`를
설정하면 "Fix all"을 사용할 때 안전하지 않은 수정을 적용하도록 활성화할 수 있습니다.

수정의 안전성이 작동하는 방식에 대한 자세한 내용은 [Ruff 수정 문서](https://docs.astral.sh/ruff/linter/#fix-safety)를 참고하세요.

## 호버

주석의 NoQA 코드에 초점을 맞추면 서버가 규칙 문서를 제공할 수 있습니다. 보통 마우스를 올리거나 키보드 단축키를 사용하면 됩니다.

<img
src="https://astral.sh/static/GIF/v0.4.5/hover_vscode.gif"
alt="Hovering over a noqa code in VS Code"
/>

## Jupyter Notebook

Ruff의 CLI와 비슷하게 Ruff 언어 서버는 Python 파일에서 사용할 수 있는 모든 기능과 함께 Jupyter Notebook 파일을 완전히 지원합니다.

!!! note

    Ruff는 Jupyter Notebook을 기본으로 지원합니다. 버전 0.6.0부터 네이티브 언어 서버는 기본적으로 `.ipynb` 파일을 찾아 린트하거나
    형식을 지정합니다. 자세한 내용은 [Jupyter Notebook 검색](../configuration.md#jupyter-notebook-discovery) 섹션을 참고하세요.

<img
src="https://astral.sh/static/GIF/v0.4.5/ipynb_editing_vscode.gif"
alt="Editing multiple Jupyter Notebook cells in VS Code"
/>

<img
src="https://astral.sh/static/GIF/v0.4.5/ipynb_range_format_vscode.gif"
alt="Formatting a selection within a Jupyter Notebook cell in VS Code"
/>
