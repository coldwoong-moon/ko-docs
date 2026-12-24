<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/add-scripts | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로에 스크립트 추가하기

GitHub Actions 워크플로를 사용해 스크립트를 실행할 수 있습니다.

GitHub Actions 워크플로를 사용해 스크립트와 셸 명령을 실행할 수 있으며, 이는 할당된 러너에서 실행됩니다. 이 예제는 `run` 키워드로 러너에서 `npm install -g bats` 명령을 실행하는 방법을 보여 줍니다.

```yaml
jobs:
  example-job:
    runs-on: ubuntu-latest
    steps:
      - run: npm install -g bats
```

워크플로로 리포지토리에 저장된 스크립트를 실행하려면 먼저 러너에 리포지토리를 체크아웃해야 합니다. 그런 다음 `run` 키워드를 사용해 러너에서 스크립트를 실행할 수 있습니다. 다음 예제는 두 개의 스크립트를 각각 별도의 작업 단계에서 실행합니다. 러너에서 스크립트의 위치는 run 명령의 기본 작업 디렉터리를 설정해 지정합니다. 자세한 내용은 [기본 셸과 작업 디렉터리 설정하기](set-default-values-for-jobs.md)를 참고하세요.

```yaml
jobs:
  example-job:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./scripts
    steps:
      - name: Check out the repository to the runner
        uses: actions/checkout@v6
      - name: Run a script
        run: ./my-script.sh
      - name: Run another script
        run: ./my-other-script.sh
```

워크플로 작업에서 실행할 스크립트는 실행 가능해야 합니다. 워크플로 안에서 스크립트를 실행할 인터프리터에 스크립트를 인수로 전달하거나(예: `run: bash script.sh`), 파일 자체를 실행 가능하게 만들면 됩니다. 로컬에서 `git update-index --chmod=+x PATH/TO/YOUR/script.sh` 명령을 사용해 파일에 실행 권한을 부여한 다음, 파일을 리포지토리에 커밋하고 푸시할 수 있습니다. 또는 Linux와 Mac 러너에서 실행되는 워크플로라면, 스크립트를 실행하기 전에 워크플로 작업에서 파일에 실행 권한을 부여하는 명령을 추가할 수 있습니다.

```yaml
jobs:
  example-job:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./scripts
    steps:
      - name: Check out the repository to the runner
        uses: actions/checkout@v6
      - name: Make the script files executable
        run: chmod +x my-script.sh my-other-script.sh
      - name: Run the scripts
        run: |
          ./my-script.sh
          ./my-other-script.sh
```

`run` 키워드에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsrun)을 참고하세요.
