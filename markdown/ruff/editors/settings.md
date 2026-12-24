<!-- 원문: https://docs.astral.sh/ruff/editors/settings/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 설정

Ruff 언어 서버는 동작을 사용자 정의하는 설정을 받으며, 기존 `pyproject.toml`이나 `ruff.toml` 파일을 사용하여 린터와 포매터를 구성할
수 있습니다. 서버를 초기화할 때 이 설정을 제공하세요. VS Code는 설정을 위한 UI를 제공하지만, 다른 편집기에서는 직접 구성해야 할 수
있습니다. [설정하기](setup.md) 섹션에서는 각 편집기에서 설정을 둘 위치를 설명합니다.

## 최상위

### `configuration`

`configuration` 설정을 사용하면 편집기별 Ruff 동작을 구성할 수 있습니다. 다음 방법 중 하나로 할 수 있습니다.

1. **구성 파일 경로:** 구성이 들어 있는 `ruff.toml` 또는 `pyproject.toml` 파일의 경로를 지정합니다. 사용자 홈 디렉터리와 환경
    변수가 확장됩니다.
1. **인라인 JSON 구성:** 구성을 JSON 객체로 직접 제공합니다.

!!! note "Ruff `0.9.8`에서 추가됨"

    **인라인 JSON 구성** 옵션은 Ruff `0.9.8`에서 도입되었습니다.

`configuration`이 설정되지 않은 경우의 기본 동작은 명령줄에서 Ruff를 실행할 때와 마찬가지로 프로젝트의 구성(프로젝트 디렉터리에 있는
`ruff.toml`이나 `pyproject.toml`)에서 설정을 불러오는 것입니다.

편집기에서 제공한 구성(`configuration`)과 프로젝트 수준 구성 파일이 모두 있는 경우
[`configurationPreference`](#configurationpreference) 설정이 우선순위를 제어합니다.

#### 결정 순서 {: #configuration_resolution_order }

기본 `"editorFirst"` 구성 우선순위에서 Ruff는 세 가지 구성 출처의 우선순위를 다음과 같이 정합니다(높은 것부터 낮은 것 순서).

1. **개별 설정:** 편집기에 정의된 [`lineLength`](#linelength)나 [`lint.select`](#select) 같은 개별 설정
1. [**`ruff.configuration`**](#configuration): [`configuration`](#configuration) 필드로 제공된 설정(구성 파일의 경로 또는 인라인
    구성 객체)
1. **구성 파일:** 프로젝트 디렉터리에 있는 `ruff.toml`이나 `pyproject.toml` 파일에 정의된 설정(있는 경우)

예를 들어 세 출처 모두에 줄 길이가 지정되어 있으면 Ruff는 [`lineLength`](#linelength) 설정의 값을 사용합니다.

**기본값**: `null`

**타입**: `string`(구성 파일의 경로) 또는 `object`(인라인 구성)

**사용 예시**:

_구성 파일 경로 사용:_

=== "VS Code"

    ```json
    {
        "ruff.configuration": "~/path/to/ruff.toml"
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          configuration = "~/path/to/ruff.toml"
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "configuration": "~/path/to/ruff.toml"
            }
          }
        }
      }
    }
    ```

_인라인 구성 사용:_

=== "VS Code"

    ```json
    {
        "ruff.configuration": {
            "lint": {
                "unfixable": ["F401"],
                "extend-select": ["TID251"],
                "flake8-tidy-imports": {
                    "banned-api": {
                        "typing.TypedDict": {
                            "msg": "Use `typing_extensions.TypedDict` instead"
                        }
                    }
                }
            },
            "format": {
                "quote-style": "single"
            }
        }
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          configuration = {
            lint = {
              unfixable = {"F401"},
              ["extend-select"] = {"TID251"},
              ["flake8-tidy-imports"] = {
                ["banned-api"] = {
                  ["typing.TypedDict"] = {
                    msg = "Use `typing_extensions.TypedDict` instead"
                  }
                }
              }
            },
            format = {
              ["quote-style"] = "single"
            }
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "configuration": {
                "lint": {
                  "unfixable": ["F401"],
                  "extend-select": ["TID251"],
                  "flake8-tidy-imports": {
                    "banned-api": {
                      "typing.TypedDict": {
                        "msg": "Use `typing_extensions.TypedDict` instead"
                      }
                    }
                  }
                },
                "format": {
                  "quote-style": "single"
                }
              }
            }
          }
        }
      }
    }
    ```

### `configurationPreference`

VS Code와 파일 시스템의 설정을 결정할 때 사용할 전략. 기본적으로 편집기 구성이 `ruff.toml` 및 `pyproject.toml` 파일보다 우선합니다.

- `"editorFirst"`: 편집기 설정이 작업 공간에 있는 구성 파일보다 우선합니다.
- `"filesystemFirst"`: 작업 공간에 있는 구성 파일이 편집기 설정보다 우선합니다.
- `"editorOnly"`: 구성 파일을 완전히 무시합니다. 즉 편집기 설정만 사용합니다.

**기본값**: `"editorFirst"`

**타입**: `"editorFirst" | "filesystemFirst" | "editorOnly"`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.configurationPreference": "filesystemFirst"
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          configurationPreference = "filesystemFirst"
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "configurationPreference": "filesystemFirst"
            }
          }
        }
      }
    }
    ```

### `exclude`

린팅과 형식 지정에서 제외할 파일 패턴의 목록. 자세한 내용은 [문서](https://docs.astral.sh/ruff/settings/#exclude)를 참고하세요.

**기본값**: `null`

**타입**: `string[]`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.exclude": ["**/tests/**"]
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          exclude = { "**/tests/**" }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "exclude": ["**/tests/**"]
            }
          }
        }
      }
    }
    ```

### `lineLength`

린터와 포매터에 사용할 줄 길이.

**기본값**: `null`

**타입**: `int`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.lineLength": 100
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          lineLength = 100
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "lineLength": 100
            }
          }
        }
      }
    }
    ```

### `fixAll`

서버가 `source.fixAll` 코드 액션을 처리할 수 있다고 등록할지 여부.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.fixAll": false
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          fixAll = false
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "fixAll": false
            }
          }
        }
      }
    }
    ```

### `organizeImports`

서버가 `source.organizeImports` 코드 액션을 처리할 수 있다고 등록할지 여부.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.organizeImports": false
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          organizeImports = false
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "organizeImports": false
            }
          }
        }
      }
    }
    ```

### `showSyntaxErrors`

_Ruff [v0.5.0](https://astral.sh/blog/ruff-v0.5.0#changes-to-e999-and-reporting-of-syntax-errors)에서 추가됨_

구문 오류 진단을 표시할지 여부.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.showSyntaxErrors": false
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          showSyntaxErrors = false
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "showSyntaxErrors": false
            }
          }
        }
      }
    }
    ```

### `logLevel`

서버에 사용할 로그 수준.

**기본값**: `"info"`

**타입**: `"trace" | "debug" | "info" | "warn" | "error"`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.logLevel": "debug"
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          logLevel = "debug"
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "logLevel": "debug"
            }
          }
        }
      }
    }
    ```

### `logFile`

서버에 사용할 로그 파일의 경로.

설정하지 않으면 로그가 stderr에 기록됩니다.

**기본값**: `null`

**타입**: `string`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.logFile": "~/path/to/ruff.log"
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          logFile = "~/path/to/ruff.log"
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "logFile": "~/path/to/ruff.log"
            }
          }
        }
      }
    }
    ```

## `codeAction`

서버가 제공하는 코드 액션을 활성화하거나 비활성화합니다.

### `disableRuleComment.enable`

`noqa` 억제 주석으로 규칙을 비활성화하는 빠른 수정 액션을 표시할지 여부.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.codeAction.disableRuleComment.enable": false
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          codeAction = {
            disableRuleComment = {
              enable = false
            }
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "codeAction": {
                "disableRuleComment": {
                  "enable": false
                }
              }
            }
          }
        }
      }
    }
    ```

### `fixViolation.enable`

위반을 자동으로 수정하는 빠른 수정 액션을 표시할지 여부.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.codeAction.fixViolation.enable": false
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          codeAction = {
            fixViolation = {
              enable = false
            }
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "codeAction": {
                "fixViolation": {
                  "enable": false
                }
              }
            }
          }
        }
      }
    }
    ```

## `lint`

Ruff 린터 전용 설정.

### `enable` {: #lint_enable }

린팅을 활성화할지 여부. Ruff를 포매터로만 사용하려면 `false`로 설정하세요.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.lint.enable": false
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          lint = {
            enable = false
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "lint": {
                "enable": false
              }
            }
          }
        }
      }
    }
    ```

### `preview` {: #lint_preview }

린팅할 때 Ruff의 미리 보기 모드를 활성화할지 여부.

**기본값**: `null`

**타입**: `bool`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.lint.preview": true
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          lint = {
            preview = true
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "lint": {
                "preview": true
              }
            }
          }
        }
      }
    }
    ```

### `select`

기본적으로 활성화할 규칙. [문서](https://docs.astral.sh/ruff/settings/#lint_select)를 참고하세요.

**기본값**: `null`

**타입**: `string[]`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.lint.select": ["E", "F"]
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          lint = {
            select = {"E", "F"}
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "lint": {
                "select": ["E", "F"]
              }
            }
          }
        }
      }
    }
    ```

### `extendSelect`

[`lint.select`](#select)에 있는 규칙에 더하여 활성화할 규칙.

**기본값**: `null`

**타입**: `string[]`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.lint.extendSelect": ["W"]
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          lint = {
            extendSelect = {"W"}
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "lint": {
                "extendSelect": ["W"]
              }
            }
          }
        }
      }
    }
    ```

### `ignore`

기본적으로 비활성화할 규칙. [문서](https://docs.astral.sh/ruff/settings/#lint_ignore)를 참고하세요.

**기본값**: `null`

**타입**: `string[]`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.lint.ignore": ["E4", "E7"]
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          lint = {
            ignore = {"E4", "E7"}
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "lint": {
                "ignore": ["E4", "E7"]
              }
            }
          }
        }
      }
    }
    ```

## `format`

Ruff 포매터 전용 설정.

### `preview` {: #format_preview }

형식을 지정할 때 Ruff의 미리 보기 모드를 활성화할지 여부.

**기본값**: `null`

**타입**: `bool`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.format.preview": true
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          format = {
            preview = true
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "format": {
                "preview": true
              }
            }
          }
        }
      }
    }
    ```

### `backend` {: #format_backend }

파일의 형식을 지정하는 데 사용할 백엔드. 다음 옵션을 사용할 수 있습니다.

- `"internal"`: 내장 Ruff 포매터를 사용합니다
- `"uv"`: 형식 지정에 uv를 사용합니다(uv >= 0.8.13 필요)

`internal`의 경우 포매터 버전이 선택한 Ruff 버전과 일치하지만, `uv`의 경우 포매터 버전이 다를 수 있습니다.

`ruff server --untrusted-workspace`로 서버를 시작하면 uv 백엔드가 비활성화됩니다. 이 플래그를 사용하면 이 설정과 관계없이 서버가
항상 내부 포매터를 사용합니다. 이렇게 하면 작업 공간 구성으로 인해 uv가 신뢰할 수 없는 코드를 실행하는 것을 막을 수 있습니다.

**기본값**: `"internal"`

**타입**: `"internal" | "uv"`

**사용 예시**:

=== "VS Code"

    ```json
    {
        "ruff.format.backend": "uv"
    }
    ```

=== "Neovim"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          format = {
            backend = "uv"
          }
        }
      }
    })
    ```

=== "Zed"

    ```json
    {
      "lsp": {
        "ruff": {
          "initialization_options": {
            "settings": {
              "format": {
                "backend": "uv"
              }
            }
          }
        }
      }
    }
    ```

## VS Code 전용

또한 Ruff 확장은 다음과 같은 VS Code 전용 설정을 제공합니다. 이 설정은 언어 서버에서 사용되지 않으며 확장에만 관련이 있습니다.

### `enable`

Ruff 확장을 활성화할지 여부. 이 설정을 수정하면 VS Code를 다시 시작해야 적용됩니다.

**기본값**: `true`

**타입**: `bool`

**사용 예시**:

```json
{
    "ruff.enable": false
}
```

### `importStrategy`

`ruff` 실행 파일을 불러오는 전략.

- `fromEnvironment`는 환경에서 Ruff를 찾고, 없으면 번들 버전을 사용합니다
- `useBundled`는 확장에 번들로 포함된 버전을 사용합니다

**기본값**: `"fromEnvironment"`

**타입**: `"fromEnvironment" | "useBundled"`

**사용 예시**:

```json
{
    "ruff.importStrategy": "useBundled"
}
```

### `interpreter`

Python 인터프리터 경로의 목록. 목록이지만 첫 번째 인터프리터만 사용됩니다.

인터프리터는 [`ruff.importStrategy`](#importstrategy)가 `fromEnvironment`로 설정되어 있을 때 `ruff` 실행 파일을 찾는 데
사용됩니다.

**기본값**: `[]`

**타입**: `string[]`

**사용 예시**:

```json
{
    "ruff.interpreter": ["/home/user/.local/bin/python"]
}
```

### `nativeServer`

!!! warning "사용 중단됨"

    이 설정은 Ruff 0.17부터 사용 중단되었습니다. Ruff 확장은 항상 네이티브 언어 서버를 사용합니다.

네이티브 언어 서버를 사용할지, [`ruff-lsp`](https://github.com/astral-sh/ruff-lsp)를 사용할지, 아니면 Ruff 버전과 확장 설정에
따라 둘 중 하나를 자동으로 결정할지 여부.

**기본값**: `"auto"`

**타입**: `"on" | "off" | "auto" | true | false`

**사용 예시**:

```json
{
    "ruff.nativeServer": "on"
}
```

### `path`

`ruff` 실행 파일 경로의 목록.

목록에서 존재하는 첫 번째 실행 파일이 사용됩니다. 이 설정은 [`ruff.importStrategy`](#importstrategy) 설정보다 우선합니다.

**기본값**: `[]`

**타입**: `string[]`

**사용 예시**:

```json
{
    "ruff.path": ["/home/user/.local/bin/ruff"]
}
```

### `trace.server`

언어 서버의 추적 수준. 자세한 내용은
[LSP 명세](https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/#traceValue)를 참고하세요.

**기본값**: `"off"`

**타입**: `"off" | "messages" | "verbose"`

**사용 예시**:

```json
{
    "ruff.trace.server": "messages"
}
```
