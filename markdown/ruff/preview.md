<!-- 원문: https://docs.astral.sh/ruff/preview/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 미리 보기

Ruff에는 모든 사용자에게 변경을 적용하기 전에 커뮤니티의 피드백을 받을 기회를 제공하고 변경이 순이익이라는 확신을 높이기 위해,
직접 선택하여 사용하는 미리 보기 모드가 포함되어 있습니다.

미리 보기 모드는 새로운 린트 규칙과 수정, 포매터 스타일 변경, 인터페이스 업데이트 등 불안정한 기능 모음을 활성화합니다. 미리 보기 모드를 사용하면 사용 중단된 기능에 대한 경고가 오류로 바뀔 수 있습니다.

미리 보기 모드를 활성화하는 것만으로 모든 미리 보기 규칙이 활성화되지는 않습니다. 미리 보기 규칙을 선택하는 방법에 대한 자세한 내용은 [규칙 섹션](#using-rules-that-are-in-preview)을 참고하세요.

## 미리 보기 모드 활성화하기

미리 보기 모드는 CLI에서 `--preview` 플래그를 사용하거나 Ruff 구성 파일에 `preview = true`를 설정하여 활성화할 수 있습니다.

미리 보기 모드는 린팅과 형식 지정에 대해 각각 구성할 수 있습니다. 미리 보기 스타일 형식 지정 없이 미리 보기 린트 규칙을 활성화하려면:

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    preview = true
    ```

=== "ruff.toml"

    ```toml
    [lint]
    preview = true
    ```

=== "CLI"

    ```console
    ruff check --preview
    ```


미리 보기 린트 규칙을 활성화하지 않고 미리 보기 스타일 형식 지정을 활성화하려면:

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    preview = true
    ```

=== "ruff.toml"

    ```toml
    [format]
    preview = true
    ```

=== "CLI"

    ```console
    ruff format --preview
    ```

## 미리 보기에 있는 규칙 사용하기

미리 보기로 표시된 규칙은 미리 보기 모드가 활성화된 경우에만 선택할 수 있습니다. 예를 들어 가상의 규칙 `HYP001`을 생각해
봅시다. `HYP001`이 미리 보기에 있다면, 선택한 규칙 집합에 추가해도 활성화되지 _않습니다_.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    extend-select = ["HYP001"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    extend-select = ["HYP001"]
    ```

=== "CLI"

    ```console
    ruff check --extend-select HYP001
    ```


다음과 같이 `HYP` 범주를 선택해도 활성화되지 _않습니다_.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    extend-select = ["HYP"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    extend-select = ["HYP"]
    ```

=== "CLI"

    ```console
    ruff check --extend-select HYP
    ```


마찬가지로 `ALL` 선택자로도 활성화되지 _않습니다_.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    select = ["ALL"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    select = ["ALL"]
    ```

=== "CLI"

    ```console
    ruff check --select ALL
    ```

하지만 미리 보기 모드를 활성화하면 위의 모든 경우에 _활성화됩니다_.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    extend-select = ["HYP"]
    preview = true
    ```

=== "ruff.toml"

    ```toml
    [lint]
    extend-select = ["HYP"]
    preview = true
    ```

=== "CLI"

    ```console
    ruff check --extend-select HYP --preview
    ```

현재 어떤 규칙이 미리 보기에 있는지 보려면 [규칙 레퍼런스](https://docs.astral.sh/ruff/rules/)를 방문하세요.

## 개별 미리 보기 규칙 선택하기

미리 보기 모드가 활성화되어 있을 때 규칙 범주나 접두사를 선택하면 일치하는 모든 미리 보기 규칙이 포함됩니다. 각 미리 보기 규칙을
개별적으로 선택하려면 구성 파일에서 `explicit-preview-rules` 설정을 켜면 됩니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    preview = true
    explicit-preview-rules = true
    ```

=== "ruff.toml"

    ```toml
    [lint]
    preview = true
    explicit-preview-rules = true
    ```

앞의 예시에서 `--select`에 `ALL` `HYP`, `HYP0`, `HYP00`을 사용하면 `HYP001`이 활성화되지 않습니다. 각 미리 보기 규칙을
정확한 코드로 선택해야 합니다. 예: `--select ALL,HYP001`.

미리 보기 모드가 활성화되어 있지 않으면 이 설정은 아무 효과가 없습니다.

## 사용 중단된 규칙

미리 보기 모드가 활성화되어 있으면 사용 중단된 규칙은 비활성화됩니다. 사용 중단된 규칙을 명시적으로 선택하면 오류가 발생합니다.
규칙 범주나 접두사로 선택한 경우 사용 중단된 규칙은 포함되지 않습니다.
