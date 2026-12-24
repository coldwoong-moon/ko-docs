<!-- 원문: https://docs.astral.sh/ruff/editors/migration/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# `ruff-lsp`에서 마이그레이션하기

Ruff의 이전 [언어 서버 프로토콜][Language Server Protocol] 구현인 [`ruff-lsp`][ruff-lsp]는 Python으로 작성되었고 Ruff와 별도로
배포되었습니다. 이제 더 이상 지원되지 않습니다. 이 가이드에서는 Rust로 작성되고 `ruff server` 명령으로 사용할 수 있는 Ruff의
**네이티브 서버**로 마이그레이션하는 방법을 설명합니다.

!!! note

    네이티브 서버는 Ruff 버전 `0.3.5`에서 처음 도입되었습니다. [버전 `0.4.5`에서 베타](https://astral.sh/blog/ruff-v0.4.5)로
    표시되었고 [버전 `0.5.3`에서 안정화](https://github.com/astral-sh/ruff/releases/tag/0.5.3)되었습니다. 최상의 경험을 위해 최신
    버전의 Ruff를 사용하는 것이 좋습니다.

마이그레이션 과정에는 다음 중 일부 또는 전부가 포함됩니다.

1. [사용 중단된 설정](#unsupported-settings)을 [새 설정](#new-settings)으로 마이그레이션합니다
1. 더 이상 지원되지 않는 [설정을 제거합니다](#removed-settings)
1. `ruff` 버전을 업데이트합니다

지원되지 않는 설정이나 새 설정에 대해 자세히 알아보려면 계속 읽거나, 자주 쓰는 설정과 마이그레이션 방법을 나열한
[예시](#examples)로 이동하세요.

## 지원되지 않는 설정

다음 [`ruff-lsp`][ruff-lsp] 설정은 네이티브 서버에서 지원되지 않습니다.

- `lint.run`: 네이티브 언어 서버는 기본적으로 키를 입력할 때마다 실행되므로 이 설정은 더 이상 의미가 없습니다.
- `lint.args`, `format.args`: 네이티브 서버에서는 이 설정이 [`lint.select`](settings.md#select),
    [`format.preview`](settings.md#format_preview) 등 더 세분화된 설정으로 대체되었으며,
    [`configuration`](settings.md#configuration) 설정으로 어떤 구성이든 재정의할 수 있습니다.

다음 설정은 언어 서버에서 받지 않지만 [VS Code 확장][VS Code extension]에서는 여전히 사용됩니다. 각 설정이 확장에서 어떻게
사용되는지에 대한 자세한 내용은 해당 문서를 참고하세요.

- [`path`](settings.md#path)
- [`interpreter`](settings.md#interpreter)

## 제거된 설정

또한 다음 설정은 네이티브 서버에서 지원되지 않으므로 제거해야 합니다.

- `ignoreStandardLibrary`
- `showNotifications`

## 새 설정

네이티브 서버는 [`ruff-lsp`][ruff-lsp]에 없는 여러 새 설정을 도입합니다.

- [`configuration`](settings.md#configuration)
- [`configurationPreference`](settings.md#configurationpreference)
- [`exclude`](settings.md#exclude)
- [`format.preview`](settings.md#format_preview)
- [`lineLength`](settings.md#linelength)
- [`lint.select`](settings.md#select)
- [`lint.extendSelect`](settings.md#extendselect)
- [`lint.ignore`](settings.md#ignore)
- [`lint.preview`](settings.md#lint_preview)

## 예시

아래에 나오는 모든 예시는 [VS Code 확장][VS Code extension]에만 유효합니다. 다른 편집기는 [설정](settings.md) 페이지의 해당 문서
섹션을 참고하세요.

### 구성 파일

아래와 같이 구성 파일을 제공해 왔다면:

```json
{
    "ruff.lint.args": "--config ~/.config/custom_ruff_config.toml",
    "ruff.format.args": "--config ~/.config/custom_ruff_config.toml"
}
```

새 서버로 마이그레이션하려면 [`configuration`](settings.md#configuration) 설정을 사용하여 린터와 포매터 모두에 구성을 적용하세요.

```json
{
    "ruff.configuration": "~/.config/custom_ruff_config.toml"
}
```

### `lint.args`

다음과 같이 `ruff.lint.args`를 사용하여 린터 플래그를 제공하고 있다면:

```json
{
    "ruff.lint.args": "--select=E,F --unfixable=F401 --unsafe-fixes"
}
```

[`lint.select`](settings.md#select)와 [`configuration`](settings.md#configuration) 설정을 다음과 같이 사용하여 새 서버로
마이그레이션할 수 있습니다.

```json
{
    "ruff.lint.select": ["E", "F"],
    "ruff.configuration": {
        "unsafe-fixes": true,
        "lint": {
            "unfixable": ["F401"]
        }
    }
}
```

다음 옵션은 편집기 설정에서 직접 설정할 수 있습니다.

- [`lint.select`](settings.md#select)
- [`lint.extendSelect`](settings.md#extendselect)
- [`lint.ignore`](settings.md#ignore)
- [`lint.preview`](settings.md#lint_preview)

나머지 옵션은 [`configuration`](settings.md#configuration) 설정을 사용하여 설정할 수 있습니다.

### `format.args`

다음과 같이 `ruff.format.args`를 사용하여 포매터 플래그도 제공하고 있다면:

```json
{
    "ruff.format.args": "--line-length 80 --config='format.quote-style=double'"
}
```

[`lineLength`](settings.md#linelength)와 [`configuration`](settings.md#configuration) 설정을 다음과 같이 사용하여 새 서버로
마이그레이션할 수 있습니다.

```json
{
    "ruff.lineLength": 80,
    "ruff.configuration": {
        "format": {
            "quote-style": "double"
        }
    }
}
```

다음 옵션은 편집기 설정에서 직접 설정할 수 있습니다.

- [`lineLength`](settings.md#linelength)
- [`format.preview`](settings.md#format_preview)

나머지 옵션은 [`configuration`](settings.md#configuration) 설정을 사용하여 설정할 수 있습니다.

[language server protocol]: https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/
[ruff-lsp]: https://github.com/astral-sh/ruff-lsp
[vs code extension]: https://github.com/astral-sh/ruff-vscode
