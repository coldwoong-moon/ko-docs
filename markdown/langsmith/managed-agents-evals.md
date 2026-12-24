<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-evals | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents 평가하기

코딩 에이전트와 langchain-eval-engineering 스킬로 LangSmith Managed Agents용 Harbor 평가를 개발합니다.

LangSmith Managed Agents 평가는 [Harbor](https://www.harborframework.com/docs/tasks) 태스크입니다. [`langchain-eval-engineering` 스킬](https://github.com/langchain-ai/langchain-skills/blob/main/skills/langchain-eval-engineering/SKILL.md)을 갖춘 코딩 에이전트를 사용해 프로젝트를 살펴보고, 검토할 Task Spec 초안을 작성하고, `evals/` 아래에 완전한 태스크를 작성하세요.

Managed Agents가 Harbor 워크스페이스를 초기화합니다. Harbor는 격리된 환경에서 각 태스크에 대해 관리형 에이전트를 실행하고 결과를 기록합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 사전 준비 사항

평가하기 전에 다음이 준비되어 있는지 확인하세요.

- `mda init`으로 만든 LangSmith Managed Agents 프로젝트, 또는 에이전트 엔트리가 있는 기존 프로젝트.
- 고정된 버전의 Harbor와 플러그인을 실행하는 [`uv`](https://docs.astral.sh/uv/).
- Harbor가 태스크 환경에 사용하는 [Docker](https://docs.docker.com/get-docker/).
- 코딩 에이전트. Agent Skills를 지원하는 에이전트는 `langchain-eval-engineering`을 직접 설치할 수 있습니다. 다른 에이전트에는 세션에서 스킬 지침을 제공하세요.

## `langchain-eval-engineering` 스킬 추가하기

[`langchain-eval-engineering` 스킬](https://github.com/langchain-ai/langchain-skills/blob/main/skills/langchain-eval-engineering/SKILL.md)은 코딩 에이전트가 에이전트를 파악하고, Task Spec을 제안하고, 검토를 거친 Harbor 태스크를 만드는 과정을 안내합니다. 현재 프로젝트에 추가하려면 다음을 실행하세요.

```bash
uvx --from npx-skills skills add langchain-ai/langchain-skills --skill langchain-eval-engineering --yes
```

어떤 코딩 에이전트든 사용할 수 있습니다.

!!! tip

    [Deep Agents Code](https://docs.langchain.com/oss/python/deepagents/code/overview)(`dcode`)를 사용하려면 다음으로 설치합니다.

    ```bash
    curl -LsSf https://langch.in/dcode | bash
    ```

    제공업체 설정과 대화형 사용은 [Deep Agents Code 빠른 시작](https://docs.langchain.com/oss/python/deepagents/code/quickstart)을 참고하세요.

## 코딩 에이전트로 평가 개발하기

1. **평가 워크스페이스 초기화하기**

    프로젝트 루트에서 다음을 실행합니다.

    ```bash
    uv run mda evals init -i
    ```

    대화형 핸드오프는 Deep Agents Code, Claude Code, Codex, Cursor를 비롯해 감지된 코딩 에이전트를 나열합니다. 에이전트를 선택하면 프로젝트 디렉터리에서 그 에이전트가 시작되고 평가 엔지니어링 프롬프트가 실행됩니다. 다른 에이전트에 쓸 프롬프트를 복사하거나, 종료했다가 나중에 돌아올 수도 있습니다.

    초기화하면 다음이 만들어집니다.

    ```text
    my-agent/
    ├── evals/
    │   └── harbor-job.json
    └── .mda/
        └── evals/
            ├── runtime.json
            └── harbor-adapter/
    ```

    `evals/harbor-job.json`은 사용자가 소유합니다. LangSmith Managed Agents는 이 파일이 없을 때만 작성하므로 이후의 편집 내용이 보존됩니다. `.mda/evals/` 아래의 파일은 생성된 파일입니다.

2. **코딩 에이전트 세션 시작하기**

    핸드오프는 선택한 코딩 에이전트에게 `eval-engineering` 스킬을 설치해 프로젝트에 사용하도록 요청합니다. 이 스킬은 에이전트를 `langchain-eval-engineering`으로 안내합니다. 이미 스킬을 추가했다면 그 세션에서 계속하세요.

    코딩 에이전트에게 스킬의 검토 흐름을 따르고 Managed Agents 태스크 구성을 사용하도록 요청합니다.

    ??? note "langchain-eval-engineering 스킬로 Harbor 평가 개발하기"

        langchain-eval-engineering 스킬을 사용해 이 Managed Agent의 Harbor 평가를
        개발하세요. 먼저 프로젝트와 기존 평가를 살펴보세요. Task Spec 초안을
        작성하고 제 검토를 기다린 다음, 승인된 태스크를 {'evals/<task>/'} 바로
        아래에 구현하세요.

    코딩 에이전트와 함께 Task Spec, 태스크 지침, 환경, 검증기, 재사용할 수 있는 프로젝트 지식을 검토하세요. 설계를 승인하면 코딩 에이전트가 실행할 수 있는 태스크를 작성합니다.

3. **Harbor 태스크 검토하기**

    `evals/` 바로 아래에서 지침과 테스트를 담고 있는 각 디렉터리가 Harbor 태스크입니다.

    ```text
    evals/
    ├── harbor-job.json
    └── <task>/
        ├── Task.md
        ├── instruction.md
        ├── task.toml
        ├── environment/
        │   └── Dockerfile
        └── tests/
            ├── test.sh
            └── <verifier>
    ```

    `Task.md`는 사람이 검토한 명세입니다. `instruction.md`는 에이전트가 할 일을 알려 줍니다. Harbor는 태스크 환경을 빌드하고, 관리형 에이전트를 실행한 다음, `tests/test.sh`를 실행합니다. 검증기는 숫자 보상을 `/logs/verifier/reward.txt`에, 또는 숫자 지표를 `/logs/verifier/reward.json`에 씁니다.

    전체 태스크 형식은 [Harbor 태스크 문서](https://www.harborframework.com/docs/tasks)를 참고하세요.

4. **평가 실행하기**

    코딩 에이전트 핸드오프에는 프로젝트와 현재 셸에 맞게 구성된 명령이 들어 있습니다. 프로젝트 루트에서 그 명령을 실행하세요.

    macOS나 Linux에서는 다음과 같은 형태입니다.

    ```bash
    HARBOR_LANGSMITH_DATASET=mda-my-agent-evals \
    PYTHONPATH=.mda/evals/harbor-adapter \
    uv run --env-file .env --python 3.12 --with 'harbor[langsmith]==0.21.0' harbor run \
      --config evals/harbor-job.json --yes \
      --plugin mda_harbor.job_plugin:MDAJobPlugin \
      --plugin mda_harbor.langsmith_plugin:LangSmithPlugin
    ```

    `my-agent`를 프로젝트 디렉터리 이름으로 바꾸세요. 생성된 명령에는 이름이 채워져 있으며 Windows에서는 PowerShell 구문을 사용합니다.

    에이전트를 편집한 뒤 명령을 다시 실행하면 프로젝트 변경 사항이 반영됩니다.

5. **결과 살펴보기**

    Harbor 결과를 엽니다.

    ```bash
    uv run --python 3.12 --with 'harbor[langsmith]==0.21.0' \
      harbor view .mda/evals/jobs
    ```

    코딩 에이전트와 함께 실패한 시도를 검토하세요. 평가가 의도한 동작을 측정하지 않으면 태스크나 검증기를 업데이트합니다. 평가가 제품의 실패를 드러내면 관리형 에이전트를 업데이트한 다음 같은 Harbor 명령을 다시 실행합니다.

## Harbor 작업 편집하기

데이터셋, 시도 횟수, 동시성, 환경 설정, 에이전트 환경 변수를 바꾸려면 `evals/harbor-job.json`을 편집합니다. `mda evals init`을 다시 실행해도 LangSmith Managed Agents는 이 파일을 보존합니다.

## LangSmith에 실행 기록하기

`LANGSMITH_API_KEY`를 사용할 수 있으면 LangSmith 플러그인이 `HARBOR_LANGSMITH_DATASET`으로 지정한 데이터셋에 Harbor 실행을 기록합니다.

## 함께 보기

- [CLI 레퍼런스](managed-agents-cli.md): `mda evals init`과 관련 플래그를 살펴봅니다.
- [에이전트 배포하기](managed-agents-deploy.md): 평가를 통과한 뒤 에이전트를 배포합니다.
- [Deep Agents Code 빠른 시작](https://docs.langchain.com/oss/python/deepagents/code/quickstart): `dcode`를 설치하고 실행합니다.
- [Harbor 통합](harbor-integrations.md): LangSmith에 Harbor 작업을 기록합니다.
- [Harbor 태스크 문서](https://www.harborframework.com/docs/tasks): 태스크, 환경, 검증기를 구성합니다.
