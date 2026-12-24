<!-- 원문: https://docs.github.com/en/actions/tutorials/store-and-share-data | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 아티팩트로 데이터 저장하고 공유하기

아티팩트를 사용해 워크플로의 작업 간에 데이터를 공유하고 해당 워크플로가 완료된 후 데이터를 저장하세요.

## 사전 요구 사항

이 튜토리얼을 완료하려면 먼저 워크플로 아티팩트를 이해해야 합니다. [워크플로 아티팩트](../concepts/workflows-and-actions/workflow-artifacts.md)를 참고하세요.

## 빌드 및 테스트 아티팩트 업로드하기

코드를 빌드하고 테스트한 결과로 테스트 실패를 디버그하는 데 사용할 수 있는 파일과 배포할 수 있는 프로덕션 코드가 생성되는 경우가 많습니다. 리포지토리에 푸시된 코드를 빌드하고 테스트하며 성공 또는 실패 상태를 보고하도록 워크플로를 구성할 수 있습니다. 배포, 실패한 테스트나 충돌 디버깅, 테스트 모음 커버리지 확인에 사용할 수 있도록 빌드 및 테스트 출력을 업로드할 수 있습니다.

`upload-artifact` 액션을 사용해 아티팩트를 업로드할 수 있습니다. 아티팩트를 업로드할 때 단일 파일이나 디렉터리 또는 여러 파일이나 디렉터리를 지정할 수 있습니다. 특정 파일이나 디렉터리를 제외하고 와일드카드 패턴을 사용할 수도 있습니다. 아티팩트의 이름을 제공하는 것이 좋지만, 이름을 제공하지 않으면 `artifact`가 기본 이름으로 사용됩니다. 구문에 대한 자세한 내용은 [actions/upload-artifact](https://github.com/actions/upload-artifact) 액션을 참고하세요.

### 예

예를 들어 리포지토리나 웹 애플리케이션에 CSS와 JavaScript로 변환해야 하는 SASS 및 TypeScript 파일이 포함되어 있을 수 있습니다. 빌드 구성이 컴파일된 파일을 `dist` 디렉터리에 출력한다고 가정하면, 모든 테스트가 성공적으로 완료된 경우 `dist` 디렉터리의 파일을 웹 애플리케이션 서버에 배포하게 됩니다.

```text
|-- hello-world (repository)
|   └── dist
|   └── tests
|   └── src
|       └── sass/app.scss
|       └── app.ts
|   └── output
|       └── test
|
```

이 예는 `src` 디렉터리의 코드를 빌드하고 `tests` 디렉터리의 테스트를 실행하는 Node.js 프로젝트용 워크플로를 만드는 방법을 보여 줍니다. `npm test`를 실행하면 `code-coverage.html`이라는 코드 커버리지 보고서가 생성되어 `output/test/` 디렉터리에 저장된다고 가정할 수 있습니다.

이 워크플로는 `dist` 디렉터리의 프로덕션 아티팩트를 업로드하지만 마크다운 파일은 모두 제외합니다. 또한 `code-coverage.html` 보고서를 다른 아티팩트로 업로드합니다.

```yaml
name: Node CI

on: [push]

jobs:
  build_and_test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v6
      - name: npm install, build, and test
        run: |
          npm install
          npm run build --if-present
          npm test
      - name: Archive production artifacts
        uses: actions/upload-artifact@v4
        with:
          name: dist-without-markdown
          path: |
            dist
            !dist/**/*.md
      - name: Archive code coverage results
        uses: actions/upload-artifact@v4
        with:
          name: code-coverage-report
          path: output/test/code-coverage.html
```

!!! tip "Tip"

    아티팩트를 다운로드하는 대신 코드 커버리지 결과를 풀 리퀘스트에 직접 표시하려면 Cobertura XML 커버리지 보고서를 Code Quality에 업로드하면 됩니다. [리포지토리의 코드 커버리지 설정하기](https://docs.github.com/en/code-security/how-tos/maintain-quality-code/set-up-code-coverage)를 참고하세요.

## 사용자 지정 아티팩트 보존 기간 구성하기

워크플로가 만든 개별 아티팩트에 대해 사용자 지정 보존 기간을 정의할 수 있습니다. 워크플로를 사용해 새 아티팩트를 만들 때 `upload-artifact` 액션에 `retention-days`를 사용할 수 있습니다. 이 예는 `my-artifact`라는 아티팩트에 대해 5일의 사용자 지정 보존 기간을 설정하는 방법을 보여 줍니다.

```yaml
  - name: 'Upload Artifact'
    uses: actions/upload-artifact@v4
    with:
      name: my-artifact
      path: my_file.txt
      retention-days: 5
```

`retention-days` 값은 리포지토리, 조직 또는 엔터프라이즈에서 설정한 보존 한도를 초과할 수 없습니다.

## 워크플로 실행 중에 아티팩트 다운로드하기

[`actions/download-artifact`](https://github.com/actions/download-artifact) 액션을 사용해 워크플로 실행 중에 이전에 업로드한 아티팩트를 다운로드할 수 있습니다.

!!! note "Note"

    다른 워크플로나 워크플로 실행에서 아티팩트를 다운로드하려면 토큰과 실행 식별자를 제공해야 합니다. `download-artifact` 액션 문서의 [Download Artifacts from other Workflow Runs or Repositories](https://github.com/actions/download-artifact?tab=readme-ov-file#download-artifacts-from-other-workflow-runs-or-repositories)를 참고하세요.

개별 아티팩트를 다운로드하려면 아티팩트의 이름을 지정하세요. 이름을 지정하지 않고 아티팩트를 업로드했다면 기본 이름은 `artifact`입니다.

```yaml
- name: Download a single artifact
  uses: actions/download-artifact@v5
  with:
    name: my-artifact
```

이름을 지정하지 않으면 워크플로 실행의 모든 아티팩트를 다운로드할 수도 있습니다. 이는 많은 아티팩트로 작업하는 경우에 유용할 수 있습니다.

```yaml
- name: Download all workflow run artifacts
  uses: actions/download-artifact@v5
```

워크플로 실행의 모든 아티팩트를 다운로드하면 각 아티팩트의 이름을 사용해 아티팩트별 디렉터리가 만들어집니다.

구문에 대한 자세한 내용은 [actions/download-artifact](https://github.com/actions/download-artifact) 액션을 참고하세요.

## 워크플로의 작업 간에 데이터 전달하기

`upload-artifact`와 `download-artifact` 액션을 사용해 워크플로의 작업 간에 데이터를 공유할 수 있습니다. 이 예제 워크플로는 같은 워크플로의 작업 간에 데이터를 전달하는 방법을 보여 줍니다. 자세한 내용은 [actions/upload-artifact](https://github.com/actions/upload-artifact)와 [download-artifact](https://github.com/actions/download-artifact) 액션을 참고하세요.

이전 작업의 아티팩트에 의존하는 작업은 의존 대상 작업이 성공적으로 완료될 때까지 기다려야 합니다. 이 워크플로는 `needs` 키워드를 사용해 `job_1`, `job_2`, `job_3`이 순차적으로 실행되게 합니다. 예를 들어 `job_2`는 `needs: job_1` 구문을 사용해 `job_1`을 필요로 합니다.

작업 1은 다음 단계를 수행합니다.

- 수학 계산을 수행하고 결과를 `math-homework.txt`라는 텍스트 파일에 저장합니다.
- `upload-artifact` 액션을 사용해 `math-homework.txt` 파일을 `homework_pre`라는 아티팩트 이름으로 업로드합니다.

작업 2는 이전 작업의 결과를 사용합니다.

- 이전 작업에서 업로드한 `homework_pre` 아티팩트를 다운로드합니다. 기본적으로 `download-artifact` 액션은 단계가 실행 중인 작업 공간 디렉터리에 아티팩트를 다운로드합니다. `path` 입력 매개변수를 사용해 다른 다운로드 디렉터리를 지정할 수 있습니다.
- `math-homework.txt` 파일의 값을 읽고, 수학 계산을 수행하고, 결과를 다시 `math-homework.txt`에 저장해 내용을 덮어씁니다.
- `math-homework.txt` 파일을 업로드합니다. `v4`에서는 아티팩트가 변경할 수 없는 것으로 간주되므로 아티팩트에 다른 입력인 `homework_final`을 이름으로 전달합니다.

작업 3은 이전 작업에서 업로드한 결과를 표시합니다.

- 작업 2에서 `homework_final` 아티팩트를 다운로드합니다.
- 수학 방정식의 결과를 로그에 출력합니다.

이 워크플로 예에서 수행되는 전체 수학 연산은 `(3 + 7) x 9 = 90`입니다.

```yaml
name: Share data between jobs

on: [push]

jobs:
  job_1:
    name: Add 3 and 7
    runs-on: ubuntu-latest
    steps:
      - shell: bash
        run: |
          expr 3 + 7 > math-homework.txt
      - name: Upload math result for job 1
        uses: actions/upload-artifact@v4
        with:
          name: homework_pre
          path: math-homework.txt

  job_2:
    name: Multiply by 9
    needs: job_1
    runs-on: windows-latest
    steps:
      - name: Download math result for job 1
        uses: actions/download-artifact@v5
        with:
          name: homework_pre
      - shell: bash
        run: |
          value=`cat math-homework.txt`
          expr $value \* 9 > math-homework.txt
      - name: Upload math result for job 2
        uses: actions/upload-artifact@v4
        with:
          name: homework_final
          path: math-homework.txt

  job_3:
    name: Display results
    needs: job_2
    runs-on: macOS-latest
    steps:
      - name: Download math result for job 2
        uses: actions/download-artifact@v5
        with:
          name: homework_final
      - name: Print the final result
        shell: bash
        run: |
          value=`cat math-homework.txt`
          echo The result is $value
```

워크플로 실행은 생성한 모든 아티팩트를 보관합니다. 보관된 아티팩트를 다운로드하는 방법에 대한 자세한 내용은 [워크플로 아티팩트 다운로드하기](../how-tos/manage-workflow-runs/download-workflow-artifacts.md)를 참고하세요.

## 아티팩트 검증하기

upload-artifact 액션은 사용될 때마다 `digest`라는 출력을 반환합니다. 이는 워크플로 실행 중에 업로드한 아티팩트의 SHA256 다이제스트입니다.

그런 다음 download-artifact 액션을 사용해 해당 아티팩트를 다운로드하면 다운로드한 아티팩트의 다이제스트를 자동으로 계산하고 upload-artifact 단계의 출력과 일치하는지 검증합니다.

다이제스트가 일치하지 않으면 실행에서 UI와 작업 로그에 경고를 표시합니다.

SHA256 다이제스트를 보려면 upload-artifact 작업의 로그를 열거나 워크플로 실행 UI에 표시되는 아티팩트 출력에서 확인하세요.
