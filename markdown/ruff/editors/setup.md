<!-- 원문: https://docs.astral.sh/ruff/editors/setup/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 설정하기

사용하는 편집기에 따른 구체적인 설정 안내가 있습니다. 이 목록에 사용하는 편집기가 없고 설정 가이드를 원한다면 이슈를 열어 주세요.

편집기와 관계없이 [`ruff-lsp`](https://github.com/astral-sh/ruff-lsp)에서 구성을 옮기는 경우, 변경되었거나 더 이상 사용할 수 없는
설정이 여러 개 있습니다. 자세한 내용은 [마이그레이션 가이드](migration.md)를 참고하세요.

!!! note

    아래의 설정 안내는 최선의 노력으로 제공됩니다. 편집기에서 Ruff를 설정하는 동안 문제가 발생하면
    [이슈를 열어](https://github.com/astral-sh/ruff/issues/new) 도움을 요청하고 이 문서를 개선하는 데 도움을 주세요.

## VS Code

[VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=charliermarsh.ruff)에서 Ruff 확장을 설치하세요. Ruff
언어 서버를 최상으로 사용하려면 Ruff 확장 버전 `2024.32.0` 이상을 사용하는 것이 좋습니다.

Ruff 확장에 대한 자세한 문서는 확장 저장소의 [README](https://github.com/astral-sh/ruff-vscode/blob/main/README.md)를 참고하세요.

## Neovim

Neovim에서는 내장 LSP 클라이언트를 사용하여 [`vim.lsp.config`](<https://neovim.io/doc/user/lsp.html#vim.lsp.config()>)(Neovim
0.11+)나 [`nvim-lspconfig`](https://github.com/neovim/nvim-lspconfig) 플러그인(Neovim 0.10 이하)으로 Ruff 언어 서버를 설정할 수
있습니다.

[`vim.lsp.config`](<https://neovim.io/doc/user/lsp.html#vim.lsp.config()>)로 설정하려면
[`nvim-lspconfig`에서 제공하는 기본 구성](https://github.com/neovim/nvim-lspconfig/blob/master/lsp/ruff.lua)을 사용하거나 외부
의존성 없이 서버를 구성하면 됩니다.

=== "Neovim 0.11+ (without external dependencies)"

    다음 구성은 `nvim/lsp/ruff.lua`나 `nvim/after/lsp/ruff.lua`에 저장해야 합니다.

    ```lua
    ---@type vim.lsp.Config  
    return {
      cmd = { 'ruff', 'server' },
      filetypes = { 'python' },
      root_markers = { 'pyproject.toml', 'ruff.toml', '.ruff.toml', '.git' },
      init_options = {
        settings = {
          -- Ruff language server settings go here
        }
      }
    }
    ```

    그런 다음 `init.lua`에 다음을 포함하여 서버를 활성화하세요.

    ```lua
    vim.lsp.enable('ruff')
    ```

=== "Neovim 0.11+ (with [`vim.lsp.config`](https://neovim.io/doc/user/lsp.html#vim.lsp.config()) and [`nvim-lspconfig`](https://github.com/neovim/nvim-lspconfig))"

    ```lua
    vim.lsp.config('ruff', {
      init_options = {
        settings = {
          -- Ruff language server settings go here
        }
      }
    })

    vim.lsp.enable('ruff')
    ```

=== "Neovim 0.10 (with [`nvim-lspconfig`](https://github.com/neovim/nvim-lspconfig))"

    !!! note

        [`nvim-lspconfig`](https://github.com/neovim/nvim-lspconfig)는
        [`vim.lsp.config`](<https://neovim.io/doc/user/lsp.html#vim.lsp.config()>)를 사용하도록 Neovim 0.10 이하에 대한 지원을
        [사용 중단](https://github.com/neovim/nvim-lspconfig/issues/3693)했습니다.

    ```lua
    require('lspconfig').ruff.setup({
      init_options = {
        settings = {
          -- Ruff language server settings go here
        }
      }
    })
    ```

!!! note

    설치된 `nvim-lspconfig` 버전에
    [neovim/nvim-lspconfig@`70d1c2c`](https://github.com/neovim/nvim-lspconfig/commit/70d1c2c31a88af4b36019dc1551be16bffb8f9db)의
    변경 사항이 포함되어 있다면 Ruff 버전 `0.5.3` 이상을 사용해야 합니다.

(Pyright 같은) 다른 언어 서버와 함께 Ruff를 사용한다면 [`textDocument/hover`](features.md#hover) 같은 특정 기능은 그 언어 서버에
맡기고 싶을 수 있습니다.

```lua
vim.api.nvim_create_autocmd("LspAttach", {
  group = vim.api.nvim_create_augroup('lsp_attach_disable_ruff_hover', { clear = true }),
  callback = function(args)
    local client = vim.lsp.get_client_by_id(args.data.client_id)
    if client == nil then
      return
    end
    if client.name == 'ruff' then
      -- Disable hover in favor of Pyright
      client.server_capabilities.hoverProvider = false
    end
  end,
  desc = 'LSP: Disable hover capability from Ruff',
})
```

린팅, 형식 지정, 임포트 정리에 Ruff만 사용하려면 Pyright에서 해당 기능을 비활성화할 수 있습니다.

```lua
vim.lsp.config('pyright', {
  settings = {
    pyright = {
      -- Using Ruff's import organizer
      disableOrganizeImports = true,
    },
    python = {
      analysis = {
        -- Ignore all files for analysis to exclusively use Ruff for linting
        ignore = { '*' },
      },
    },
  },
})
```

기본적으로 Ruff의 로그 수준은 `info`로 설정됩니다. 로그 수준을 변경하려면 [`logLevel`](settings.md#loglevel) 설정을 지정하세요.

```lua
vim.lsp.config('ruff', {
  init_options = {
    settings = {
      logLevel = 'debug',
    }
  }
})
```

기본적으로 Ruff는 stderr에 로그를 쓰며, 이는 Neovim의 LSP 클라이언트 로그 파일(`:lua vim.print(vim.lsp.get_log_path())`)에서 볼 수
있습니다. [`logFile`](settings.md#logfile) 설정으로 로그를 별도의 파일로 보낼 수도 있습니다.

Neovim과 Ruff 사이의 추적 로그를 보려면 Neovim LSP 클라이언트의 로그 수준을 `debug`로 설정하세요.

=== "Neovim 0.12+"

    ```lua
    vim.lsp.log.set_level('debug')
    ```

=== "Neovim 0.11"

    ```lua
    vim.lsp.set_log_level('debug')
    ```

<details>
<summary>Neovim용 <a href="https://github.com/stevearc/conform.nvim"><code>conform.nvim</code></a> 플러그인을 사용하는 경우.</summary>

```lua
require("conform").setup({
    formatters_by_ft = {
        python = {
          -- To fix auto-fixable lint errors.
          "ruff_fix",
          -- To run the Ruff formatter.
          "ruff_format",
          -- To organize the imports.
          "ruff_organize_imports",
        },
    },
})
```

</details>

<details>
<summary>Neovim용 <a href="https://github.com/mfussenegger/nvim-lint"><code>nvim-lint</code></a> 플러그인을 사용하는 경우.</summary>

```lua
require("lint").linters_by_ft = {
  python = { "ruff" },
}
```

</details>

<details>
<summary>Neovim 또는 Vim용 <a href="https://github.com/dense-analysis/ale">ALE</a> 플러그인을 사용하는 경우.</summary>

<i>Neovim(Lua 사용):</i>

```lua
-- Linters
vim.g.ale_linters = { python = { "ruff" } }
-- Fixers
vim.g.ale_fixers = { python = { "ruff", "ruff_format" } }
```

<i>Vim(Vimscript 사용):</i>

```vim
" Linters
let g:ale_linters = { "python": ["ruff"] }
" Fixers
let g:ale_fixers = { "python": ["ruff", "ruff_format"] }
```

fixer의 경우 <code>ruff</code>는 (자동으로 수정할 수 있는 모든 문제를 수정하기 위해) <code>ruff check --fix</code>를 실행하고,
<code>ruff_format</code>은 <code>ruff format</code>을 실행합니다.

</details>

## Vim

[`vim-lsp`](https://github.com/prabirshrestha/vim-lsp) 플러그인을 사용하여 Vim에서 Ruff 언어 서버를 구성할 수 있습니다. 설정하려면
[`vim-lsp`](https://github.com/prabirshrestha/vim-lsp) 플러그인을 설치하고 `.vimrc`에 다음을 사용하여 서버를 등록하세요.

```vim
if executable('ruff')
    au User lsp_setup call lsp#register_server({
        \ 'name': 'ruff',
        \ 'cmd': {server_info->['ruff', 'server']},
        \ 'allowlist': ['python'],
        \ 'workspace_config': {},
        \ })
endif
```

언어 서버를 구성하는 방법에 대한 자세한 내용은 `vim-lsp`
[문서](https://github.com/prabirshrestha/vim-lsp/blob/master/doc/vim-lsp.txt)를 참고하세요.

(Pyright 같은) 다른 LSP와 함께 Ruff를 사용한다면, `s:on_lsp_buffer_enabled()` 함수에 다음을 추가하여
[`textDocument/hover`](features.md#hover) 같은 특정 기능을 그 LSP에 맡기고 싶을 수 있습니다.

```vim
function! s:on_lsp_buffer_enabled() abort
    " add your keybindings here (see https://github.com/prabirshrestha/vim-lsp?tab=readme-ov-file#registering-servers)

    let l:capabilities = lsp#get_server_capabilities('ruff')
    if !empty(l:capabilities)
      let l:capabilities.hoverProvider = v:false
    endif
endfunction
```

Ruff는 [coc.nvim](https://github.com/neoclide/coc.nvim)용 [coc-pyright](https://github.com/fannheyward/coc-pyright) 확장의
일부로도 사용할 수 있습니다.

<details>
<summary>Ruff는 <a href="https://github.com/mattn/efm-langserver">efm 언어 서버</a>를 통해 몇 줄만으로 통합할 수도 있습니다.</summary>

다음은 efm이 Python 파일의 린팅과 형식 지정에 Ruff를 사용하도록 하는 구성 예시입니다.

```yaml
tools:
  python-ruff:
    lint-command: "ruff check --stdin-filename ${INPUT} --output-format concise --quiet -"
    lint-stdin: true
    lint-formats:
      - "%f:%l:%c: %m"
    format-command: "ruff format --stdin-filename ${INPUT} --quiet -"
    format-stdin: true
```

</details>

## Helix

Helix의 [언어 구성 파일](https://docs.helix-editor.com/languages.html#languagestoml-files)을 열고 다음과 같이 언어 서버를
추가하세요.

```toml
[language-server.ruff]
command = "ruff"
args = ["server"]
```

그런 다음 Python에 사용할 언어 서버로 등록합니다. Python에 사용하도록 등록된 언어 서버가 아직 없다면 `languages.toml`에 다음을
추가하세요.

```toml
[[language]]
name = "python"
language-servers = ["ruff"]
```

`language-servers`가 이미 정의되어 있다면 목록에 `"ruff"`를 추가하기만 하면 됩니다. 예를 들어 이미 `pylsp`가 언어 서버로 있다면
언어 항목을 다음과 같이 수정하면 됩니다.

```toml
[[language]]
name = "python"
language-servers = ["ruff", "pylsp"]
```

!!! note

    한 언어에 대한 여러 언어 서버 지원은 Helix 버전
    [`23.10`](https://github.com/helix-editor/helix/blob/master/CHANGELOG.md#2310-2023-10-24) 이상에서만 사용할 수 있습니다.

예를 들어 자동 형식 지정을 켜려면 `auto-format = true`를 추가하세요.

```toml
[[language]]
name = "python"
language-servers = ["ruff", "pylsp"]
auto-format = true
```

여기서 사용할 수 있는 더 많은 설정은 [Helix 문서](https://docs.helix-editor.com/languages.html)를 참고하세요.

`[language-server.ruff.config.settings]`를 사용하여 `ruff server`에 설정을 전달할 수 있습니다. 예:

```toml
[language-server.ruff.config.settings]
lineLength = 80

[language-server.ruff.config.settings.lint]
select = ["E4", "E7"]
preview = false

[language-server.ruff.config.settings.format]
preview = true
```

기본적으로 Ruff의 로그 수준은 `info`로 설정됩니다. 로그 수준을 변경하려면 [`logLevel`](settings.md#loglevel) 설정을 지정하세요.

```toml
[language-server.ruff]
command = "ruff"
args = ["server"]

[language-server.ruff.config.settings]
logLevel = "debug"
```

[`logFile`](settings.md#logfile) 설정으로 Ruff의 로그를 별도의 파일로 보낼 수도 있습니다.

Helix와 Ruff 사이의 추적 로그를 보려면 Helix를 시작할 때 `-v`(verbose) 플래그를 전달하세요.

```sh
hx -v path/to/file.py
```

## Kate

1. [LSP Client 플러그인](https://docs.kde.org/stable5/en/kate/kate/plugins.html#kate-application-plugins)을 활성화합니다.
1. LSP Client를 [원하는 대로](https://docs.kde.org/stable5/en/kate/kate/kate-application-plugin-lspclient.html) 설정합니다.
1. 마지막으로 `Settings` -> `Configure Kate` -> `LSP Client` -> `User Server Settings`에 다음을 추가합니다.

```json
{
  "servers": {
    "python": {
      "command": ["ruff", "server"],
      "url": "https://github.com/astral-sh/ruff",
      "highlightingModeRegex": "^Python$",
      "settings": {}
    }
  }
}
```

서버를 구성하는 방법에 대한 자세한 내용은
[LSP Client 문서](https://docs.kde.org/stable5/en/kate/kate/kate-application-plugin-lspclient.html)를 참고하세요.

!!! important

    Kate의 LSP Client 플러그인은 같은 언어에 여러 서버를 지원하지 않습니다. 우회 방법으로
    [`python-lsp-server`](https://github.com/python-lsp/python-lsp-server)와
    [`python-lsp-ruff`](https://github.com/python-lsp/python-lsp-ruff) 플러그인을 함께 사용하여 다른 언어 서버와 Ruff를 함께 사용할 수
    있습니다. [`python-lsp-ruff`](https://github.com/python-lsp/python-lsp-ruff) 플러그인은 언어 서버가 아니라 `ruff` 실행 파일을
    사용하므로, 이 설정에서는 [서버 설정](settings.md)이 사용되지 않습니다.

## Sublime Text

Sublime Text에서 Ruff를 사용하려면 Sublime Text의 [LSP](https://github.com/sublimelsp/LSP)와
[LSP-ruff](https://github.com/sublimelsp/LSP-ruff) 패키지를 설치하세요.

## PyCharm

버전 2025.3부터 PyCharm은 Ruff를 기본으로 지원합니다.

1. 설정 대화 상자에서 **Python | Tools | Ruff** 로 이동합니다.

1. **Enable** 체크박스를 선택합니다.

1. Execution mode 설정에서 PyCharm이 실행 파일을 찾는 방법을 선택합니다.

    **Interpreter** 모드: PyCharm이 인터프리터에 설치된 실행 파일을 찾습니다. 선택한 인터프리터에 Ruff 패키지를 설치하려면 _Install Ruff_ 를 클릭하세요.

    **Path** 모드: PyCharm이 `$PATH`에서 실행 파일을 찾습니다. 실행 파일을 찾지 못하면 Browse... 아이콘을 클릭하여 경로를 지정할 수 있습니다.

1. 활성화할 옵션을 선택합니다.

자세한 내용은 [PyCharm 문서](https://www.jetbrains.com/help/pycharm/lsp-tools.html#ruff)를 참고하세요.

### 외부 도구로 사용하기

Ruff는 PyCharm에서 [외부 도구](https://www.jetbrains.com/help/pycharm/configuring-third-party-tools.html)로 설치할 수 있습니다.
Preferences 창을 열고 "Tools", "External Tools"로 차례로 이동하세요. 거기에서 다음 구성으로 새 도구를 추가하세요.

![Ruff를 외부 도구로 설치하기](https://github.com/user-attachments/assets/2b7af3e4-8196-4c64-a721-5bc3d7564a72)

그러면 Ruff가 실행 가능한 액션으로 나타납니다.

![실행 가능한 액션으로 표시된 Ruff](https://user-images.githubusercontent.com/1309177/193156026-732b0aaf-3dd9-4549-9b4d-2de6d2168a33.png)

### 서드 파티 플러그인으로 사용하기

Ruff는 IntelliJ Marketplace에서 [Ruff](https://plugins.jetbrains.com/plugin/20574-ruff) 플러그인으로도 사용할 수
있습니다([@koxudaxi](https://github.com/koxudaxi)가 유지 관리).

## Emacs

Ruff는 Emacs 코어에 포함된 [`Eglot`](https://github.com/joaotavora/eglot)을 통해 언어 서버로 사용할 수 있습니다. 저장 시 자동 형식
지정과 함께 Ruff를 활성화하려면 다음 구성을 사용하세요.

```elisp
(with-eval-after-load 'eglot
  (add-to-list 'eglot-server-programs
               '(python-base-mode . ("ruff" "server"))))
(add-hook 'python-base-mode-hook
          (lambda ()
            (eglot-ensure)
            (add-hook 'after-save-hook 'eglot-format nil t)))
```

Ruff는 MELPA에서 [`flymake-ruff`](https://melpa.org/#/flymake-ruff)로 사용할 수 있습니다.

```elisp
(require 'flymake-ruff)
(add-hook 'python-mode-hook #'flymake-ruff-load)
```

Ruff는 [`emacs-ruff-format`](https://github.com/scop/emacs-ruff-format)으로도 사용할 수 있습니다.

```elisp
(require 'ruff-format)
(add-hook 'python-mode-hook 'ruff-format-on-save-mode)
```

또는 다음 구성을 설정하여 [Apheleia](https://github.com/radian-software/apheleia) 포매터 라이브러리로 사용할 수 있습니다.

```emacs-lisp
;; Replace default (black) to use ruff for sorting import and formatting.
(setf (alist-get 'python-mode apheleia-mode-alist)
      '(ruff-isort ruff))
(setf (alist-get 'python-ts-mode apheleia-mode-alist)
      '(ruff-isort ruff))
```

## TextMate

Ruff는 TextMate용 [`textmate2-ruff-linter`](https://github.com/vigo/textmate2-ruff-linter) 번들로도 사용할 수 있습니다.

## Zed

이제 Ruff 지원이 Zed에 내장되어 있습니다(별도의 확장이 필요하지 않습니다).

기본적으로 Zed는 형식 지정과 린팅에 Ruff를 사용합니다.

편집기 전체에 적용되는 Ruff 옵션을 설정하려면 `settings.json` 파일의
[`lsp.ruff.initialization_options.settings`](https://zed.dev/docs/configuring-zed#lsp) 키 아래에 [서버 설정](settings.md)을
제공하세요.

```json
{
  "lsp": {
    "ruff": {
      "initialization_options": {
        "settings": {
          // Ruff server settings go here
          "lineLength": 80,
          "lint": {
            "extendSelect": ["I"],
          }
        }
      }
    }
  }
}
```

[`format_on_save`](https://zed.dev/docs/configuring-zed#format-on-save)는 기본적으로 활성화되어 있습니다. `settings.json` 파일에서
`format_on_save`를 변경하여 Python에 대해 비활성화할 수 있습니다.

```json
{
  "languages": {
    "Python": {
      "format_on_save": "off"
    }
  }
}
```

`source.fixAll.ruff`와 `source.organizeImports.ruff` 코드 액션을 각각 활성화하여 저장할 때 린트 위반을 수정하거나 임포트를
정리하도록 Ruff를 구성할 수 있습니다.

```json
{
  "languages": {
    "Python": {
      "code_actions_on_format": {
        // Organize imports
        "source.organizeImports.ruff": true,
        // Fix all auto-fixable lint violations
        "source.fixAll.ruff": true
      }
    }
  }
}
```
