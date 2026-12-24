<!-- 원문: https://docs.github.com/en/actions/reference/github-actions-importer/custom-transformers | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 사용자 지정 변환기로 GitHub Actions Importer 확장하기

GitHub Actions Importer는 기본 제공 매핑을 확장하는 기능을 제공합니다.

## 사용자 지정 변환기 정보

GitHub Actions Importer는 사용자 지정 변환기를 만들어 기본 제공 매핑을 확장하는 기능을 제공합니다. 사용자 지정 변환기는 다음 용도로 사용할 수 있습니다.

- GitHub Actions Importer가 자동으로 변환하지 않는 항목을 변환하거나 항목이 변환되는 방식을 수정합니다. 자세한 내용은 [항목에 대한 사용자 지정 변환기 만들기](#creating-custom-transformers-for-items)를 참고하세요.
- 다른 러너 레이블을 사용하도록 러너에 대한 참조를 변환합니다. 자세한 내용은 [러너에 대한 사용자 지정 변환기 만들기](#creating-custom-transformers-for-runners)를 참고하세요.
- 기존 파이프라인의 환경 변수 값을 GitHub Actions 워크플로로 변환합니다. 자세한 내용은 [환경 변수에 대한 사용자 지정 변환기 만들기](#creating-custom-transformers-for-environment-variables)를 참고하세요.

## GitHub Actions Importer에서 사용자 지정 변환기 사용하기

사용자 지정 변환기에는 GitHub Actions Importer가 플러그인, 태스크, 러너 레이블 또는 환경 변수를 GitHub Actions에서 작동하도록 변환하는 데 사용할 수 있는 매핑 로직이 포함되어 있습니다. 사용자 지정 변환기는 Ruby를 기반으로 만든 DSL(도메인 특화 언어)로 작성되며 `.rb` 파일 확장자를 가진 파일 내에 정의됩니다.

`--custom-transformers` CLI 옵션을 사용해 `audit`, `dry-run`, `migrate` 명령에서 사용할 사용자 지정 변환기 파일을 지정할 수 있습니다.

예를 들어 `transformers.rb`라는 파일에 사용자 지정 변환기가 정의되어 있으면 다음 명령을 사용해 GitHub Actions Importer에서 사용할 수 있습니다.

```shell
gh actions-importer ... --custom-transformers transformers.rb
```

또는 글롭 패턴 구문을 사용해 여러 사용자 지정 변환기 파일을 지정할 수 있습니다. 예를 들어 `transformers`라는 디렉터리에 여러 사용자 지정 변환기 파일이 있으면 다음 명령으로 GitHub Actions Importer에 모두 제공할 수 있습니다.

```shell
gh actions-importer ... --custom-transformers transformers/*.rb
```

!!! note "Note"

    사용자 지정 변환기를 사용할 때 사용자 지정 변환기 파일은 `gh actions-importer` 명령이 실행되는 디렉터리와 같은 디렉터리 또는 그 하위 디렉터리에 있어야 합니다.

## 항목에 대한 사용자 지정 변환기 만들기

GitHub Actions Importer가 기존 빌드 단계나 트리거를 GitHub Actions의 해당 항목으로 변환할 때 사용할 사용자 지정 변환기를 만들 수 있습니다. 이는 특히 다음과 같은 경우에 유용합니다.

- GitHub Actions Importer가 항목을 자동으로 변환하지 않는 경우.
- GitHub Actions Importer가 항목을 변환하는 방식을 변경하려는 경우.
- 기존 파이프라인에서 Jenkins의 공유 라이브러리 같은 사용자 지정 또는 독점 확장을 사용하며, 이러한 단계가 GitHub Actions에서 작동하는 방식을 정의해야 하는 경우.

GitHub Actions Importer는 Ruby를 기반으로 만든 DSL을 사용해 정의된 사용자 지정 변환기를 사용합니다. 빌드 단계와 트리거에 대한 사용자 지정 변환기를 만들려면 다음 조건을 충족해야 합니다.

- 각 사용자 지정 변환기 파일에는 `transform` 메서드가 하나 이상 포함되어야 합니다.
- 각 `transform` 메서드는 `Hash`, `Hash`의 배열 또는 `nil`을 반환해야 합니다. 이 반환 값은 YAML에 정의된 액션에 해당합니다. 액션에 대한 자세한 내용은 [GitHub Actions 이해하기](../../get-started/understand-github-actions.md)를 참고하세요.

### 빌드 단계에 대한 사용자 지정 변환기의 예

다음 예는 "buildJavaScriptApp" 식별자를 사용하는 빌드 단계를 다양한 `npm` 명령을 실행하도록 변환합니다.

```ruby
transform "buildJavaScriptApp" do |item|
  command = ["build", "package", "deploy"].map do |script|
    "npm run #{script}"
  end

  {
    name: "build javascript app",
    run: command.join("\n")
  }
end
```

위의 예는 다음 GitHub Actions 워크플로 단계로 변환됩니다. 이는 `buildJavaScriptApp` 식별자가 있던 빌드 단계가 변환된 것으로 구성됩니다.

```yaml
- name: build javascript app
  run: |
    npm run build
    npm run package
    npm run deploy
```

`transform` 메서드는 인수에서 소스 CI/CD 인스턴스의 빌드 단계 식별자를 사용합니다. 이 예에서 식별자는 `buildJavaScriptLibrary`입니다. 쉼표로 구분된 값을 사용해 여러 식별자를 `transform` 메서드에 전달할 수도 있습니다. 예: `transform "buildJavaScriptApp", "buildTypeScriptApp" { |item| ... }`.

!!! note "Note"

    `item`의 데이터 구조는 CI/CD 플랫폼과 변환 중인 항목의 유형에 따라 달라집니다.

## 러너에 대한 사용자 지정 변환기 만들기

소스 CI/CD 인스턴스의 러너와 이에 해당하는 GitHub Actions 러너 간의 매핑을 사용자 지정할 수 있습니다.

GitHub Actions Importer는 Ruby를 기반으로 만든 DSL을 사용해 정의된 사용자 지정 변환기를 사용합니다. 러너에 대한 사용자 지정 변환기를 만들려면 다음 조건을 충족해야 합니다.

- 사용자 지정 변환기 파일에는 `runner` 메서드가 하나 이상 있어야 합니다.
- `runner` 메서드는 두 개의 매개변수를 받습니다. 첫 번째 매개변수는 소스 CI/CD 인스턴스의 러너 레이블이고, 두 번째 매개변수는 해당하는 GitHub Actions 러너 레이블입니다. GitHub Actions 러너에 대한 자세한 내용은 [GitHub 호스팅 러너 레퍼런스](../runners/github-hosted-runners.md#supported-runners-and-hardware-resources)를 참고하세요.

### 러너에 대한 사용자 지정 변환기의 예

다음 예는 결과 워크플로에서 하나의 러너 레이블을 하나의 GitHub Actions 러너 레이블로 변환하는 `runner` 메서드를 보여 줍니다.

```ruby
runner "linux", "ubuntu-latest"
```

`runner` 메서드를 사용해 결과 워크플로에서 하나의 러너 레이블을 여러 GitHub Actions 러너 레이블로 변환할 수도 있습니다.

```ruby
runner "big-agent", ["self-hosted", "xl", "linux"]
```

GitHub Actions Importer는 가능한 한 최선을 다해 러너 레이블을 매핑하려고 합니다. 매핑할 수 없는 경우 `ubuntu-latest` 러너 레이블이 기본값으로 사용됩니다. `runner` 메서드와 함께 특수 키워드를 사용해 이 기본값을 제어할 수 있습니다. 예를 들어 다음 사용자 지정 변환기는 GitHub Actions Importer가 `ubuntu-latest` 대신 `macos-latest`를 기본 러너로 사용하도록 지시합니다.

```ruby
runner :default, "macos-latest"
```

## 환경 변수에 대한 사용자 지정 변환기 만들기

소스 CI/CD 파이프라인의 환경 변수와 GitHub Actions의 해당 값 간의 매핑을 사용자 지정할 수 있습니다.

GitHub Actions Importer는 Ruby를 기반으로 만든 DSL을 사용해 정의된 사용자 지정 변환기를 사용합니다. 환경 변수에 대한 사용자 지정 변환기를 만들려면 다음 조건을 충족해야 합니다.

- 사용자 지정 변환기 파일에는 `env` 메서드가 하나 이상 있어야 합니다.
- `env` 메서드는 두 개의 매개변수를 받습니다. 첫 번째 매개변수는 원래 파이프라인의 환경 변수 이름이고, 두 번째 매개변수는 GitHub Actions용으로 업데이트된 환경 변수 값입니다. GitHub Actions 환경 변수에 대한 자세한 내용은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)를 참고하세요.

### 환경 변수에 대한 사용자 지정 변환기의 예

환경 변수를 매핑하도록 사용자 지정 변환기를 설정하는 방법은 여러 가지가 있습니다.

- 다음 예는 파이프라인을 변환할 때 `OCTO`라는 기존 환경 변수의 값을 `CAT`으로 설정합니다.

    ```ruby
    env "OCTO", "CAT"
    ```

    특정 환경 변수의 모든 인스턴스를 제거해 GitHub Actions 워크플로로 변환되지 않게 할 수도 있습니다. 다음 예는 이름이 `MONA_LISA`인 모든 환경 변수를 제거합니다.

    ```ruby
    env "MONA_LISA", nil
    ```

- 기존 환경 변수를 시크릿에 매핑할 수도 있습니다. 예를 들어 다음 `env` 메서드는 `MONALISA`라는 환경 변수를 `OCTOCAT`이라는 시크릿에 매핑합니다.

    ```ruby
    env "MONALISA", secret("OCTOCAT")
    ```

    이렇게 하면 변환된 워크플로에 `OCTOCAT`이라는 시크릿에 대한 참조가 설정됩니다. 시크릿이 작동하려면 GitHub 리포지토리에 시크릿을 만들어야 합니다. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md#creating-secrets-for-a-repository)를 참고하세요.

- 정규식을 사용해 여러 환경 변수의 값을 한 번에 업데이트할 수도 있습니다. 예를 들어 다음 사용자 지정 변환기는 변환된 워크플로에서 모든 환경 변수를 제거합니다.

    ```ruby
    env /.*/, nil
    ```

    다음 예는 정규식 일치 그룹을 사용해 환경 변수 값을 동적으로 생성된 시크릿으로 변환합니다.

    ```ruby
    env /^(.+)_SSH_KEY/, secret("%s_SSH_KEY)
    ```

    !!! note "Note"

        정규식을 사용할 때는 `env` 메서드가 정의되는 순서가 중요합니다. 환경 변수 이름과 일치하는 첫 번째 `env` 변환기가 이후의 `env` 메서드보다 우선합니다. 가장 구체적인 환경 변수 변환기를 먼저 정의해야 합니다.

## 법적 고지

일부 내용은 MIT 라이선스에 따라 https://github.com/github/gh-actions-importer/ 에서 가져와 수정했습니다.

```text
MIT License

Copyright (c) 2022 GitHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
