<!-- 원문: https://pip.pypa.io/en/stable/development/contributing.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 기여하기

## Pip의 내부 구조

[pip 내부 아키텍처](architecture/index.md#architecture-pip-internals)에 관한 안내서를 작성하고 있습니다. 작업을 시작할 때 도움이 될 수 있습니다.

## AI 정책

기여자가 풀 리퀘스트를 만드는 데 어떤 도구를 사용하는지 지시하지는 않지만, LLM(Large Language Model) 도구는 사람인 기여자가 완전히 이해하지 못하고 법적으로 소유자로 간주되지 않을 수도 있는 코드를 생성하는 데 자주 사용됩니다. 따라서 LLM 도구를 사용하려는 기여자는 프로젝트의 [AI 정책](https://github.com/pypa/pip/blob/main/AI_POLICY.md)을 읽고 따라야 합니다.

## 풀 리퀘스트 제출하기

무엇을 왜 하는지 잘 설명하여 `main` 브랜치를 대상으로 풀 리퀘스트를 제출하세요. pip에 기여하는 모든 코드를 배포할 법적 권한이 있어야 하며, 그 코드는 MIT 라이선스로 제공되어야 합니다.

변경 사항을 다루는 테스트를 제공하고 먼저 로컬에서 테스트를 실행하세요. pip는 여러 Python 버전과 운영 체제를 [지원합니다](../installation.md#compatibility-requirements). 모든 풀 리퀘스트는 이 모든 플랫폼을 고려하고 그곳에서 동작해야 합니다.

풀 리퀘스트는 검토하기 쉽도록 작아야 합니다. 독립적이고 범위가 제한되게 유지하세요. 패치 크기가 커질수록 검토 품질이 떨어진다는 것을 [여러 연구가 보여 주었습니다](https://smartbear.com/learn/code-review/best-practices-for-peer-code-review/). 때로는 하나의 큰 기능을 넣기 위해 작은 PR이 많이 생길 수도 있습니다. 특히 풀 리퀘스트를 PR 안에서 개발 작업이 계속 진행되는 “기능 브랜치”로 취급해서는 안 됩니다. 대신 기능을 개별적으로 검토하고 병합할 수 있는 더 작고 독립적인 부분으로 나누어야 합니다.

또한 변경과 관련 없는 코드에 대한 “겉모양” 변경은 PR 검토를 더 어렵게 하므로 포함하지 마세요. 예를 들면 주석이나 문서의 텍스트 줄바꿈을 다시 맞추거나, 빈 줄이나 줄 안의 공백을 추가하거나 제거하는 것입니다. 이런 변경은 필요하다면 “서식 정리” PR로 따로 할 수 있습니다.

주의

기여자는 풀 리퀘스트를 개발할 때 원하는 도구를 사용할 수 있지만, 제출한 코드가 프로젝트 요구 사항을 충족하고 자신이 검토 의견에 답할 수 있을 만큼 제출한 코드를 충분히 이해하도록 하는 것은 기여자의 책임입니다.

## 자동화된 테스트

모든 풀 리퀘스트와 ‘main’ 브랜치로의 병합은 [.github/workflows](https://github.com/pypa/pip/blob/main/.github/workflows) 파일을 바탕으로 [GitHub Actions](https://github.com/features/actions)를 사용해 테스트합니다. pip의 지속적 통합에 관한 자세한 내용은 [CI 문서](https://pip.pypa.io/en/latest/development/ci/)에서 볼 수 있습니다.

PR에 대한 CI 실행의 상태와 결과는 GitHub 웹 UI의 풀 리퀘스트에서 볼 수 있습니다. CI 실행이 실패하여 출력을 보고 싶은 경우, “Details” 링크 형태로 특정 빌드에 대한 CI 서비스 페이지의 링크도 찾을 수 있습니다.

풀 리퀘스트에 대해 CI를 다시 실행하려면 풀 리퀘스트를 닫았다가 다시 열거나 풀 리퀘스트에 다른 변경을 제출하면 됩니다. 필요한 경우 프로젝트 메인테이너가 작업/빌드의 재시작을 수동으로 트리거할 수 있습니다.

pip의 의존성 해석에 관한 더 넓은 소프트웨어 아키텍처와 이 기능을 자동으로 테스트하는 방법을 이해하려면 [차세대 pip 의존성 해석기 테스트하기](https://pradyunsg.me/blog/2020/03/27/pip-resolver-testing/)를 참고하세요.

## NEWS 항목

`NEWS.rst` 파일은 [towncrier](https://pypi.org/project/towncrier/)를 사용해 관리하며, 사소하지 않은 모든 변경에는 뉴스 항목이 함께 있어야 합니다.

뉴스 파일에 항목을 추가하려면 먼저 하려는 변경을 설명하는 이슈를 만들어 두어야 합니다. 풀 리퀘스트 자체가 이 역할을 *할 수도* 있지만, 전용 이슈가 있는 것이 더 좋습니다(예를 들어 코드 품질 때문에 PR이 거절되는 경우에 대비).

이슈나 풀 리퀘스트가 있으면 그 번호를 가지고 `news/` 디렉터리 안에 파일을 만듭니다. 파일 이름은 그 이슈 번호에 `removal`, `feature`, `bugfix`, `doc` 중 하나의 “유형”을 붙인 것입니다.

이슈나 PR 번호가 `1234`이고 이 변경이 버그를 수정하는 것이라면 `news/1234.bugfix.rst` 파일을 만듭니다. 여러 파일을 만들어 PR이 여러 범주에 걸치게 할 수 있습니다(예를 들어 기능을 추가하면서 동시에 이전 기능을 사용 중단하거나 제거했다면 `news/NNNN.feature.rst`와 `news/NNNN.removal.rst`를 만듭니다).

PR이 여러 이슈나 PR과 관련되면 각각에 대해 내용이 정확히 같은 파일을 만들 수 있으며, Towncrier가 중복을 제거합니다.

### NEWS 항목의 내용

이 파일의 내용은 뉴스 파일 항목의 내용으로 사용될 reStructuredText 형식의 텍스트입니다. NEWS 파일을 렌더링할 때 `towncrier`가 영향을 받는 모든 이슈에 대한 참조를 자동으로 추가하므로 항목에서 이슈나 PR 번호를 참조할 필요가 없습니다. 파일 끝에는 줄바꿈이 있어야 합니다.

`NEWS.rst` 파일의 스타일을 일관되게 유지하기 위해, 뉴스 항목은 요점만 담아 문장식 대소문자로, 80자보다 짧게, 명령형 어조로 쓰는 것이 좋습니다. 즉 항목은 “This change will …” 문장을 완성해야 합니다. 드물게 한 줄로 충분하지 않은 경우에는 명령형 어조의 요약 줄을 쓰고, 빈 줄로 구분한 다음, 기능이나 변경에 대한 설명을 하나 이상의 문단으로, 각각 80자에서 줄바꿈하여 씁니다. 뉴스 항목은 최종 사용자를 위한 것이며 최종 사용자와 관련된 세부 사항만 담아야 한다는 점을 기억하세요.

### NEWS 항목의 유형 선택하기

사소한 변경이란 뉴스 파일에 항목을 넣을 만하지 않은 모든 것입니다. 예를 들면 외부에서 보기에 아무것도 바뀌지 않는 코드 리팩터링, 오타 수정, 공백 수정 등입니다. PR을 사소한 것으로 표시하려면 기여자는 임의의 이름에 `.trivial.rst` 확장자를 가진 빈 파일을 `news/` 디렉터리에 추가하기만 하면 됩니다. POSIX 계열 운영 체제를 사용한다면 `touch news/$(uuidgen).trivial.rst`를 실행해 추가할 수 있습니다. Windows에서는 Powershell에서 `New-Item "news/$([guid]::NewGuid()).trivial.rst"`를 사용해 같은 결과를 얻을 수 있습니다. 핵심 커미터는 PR에 “skip news” 레이블을 추가해 같은 결과를 얻을 수도 있습니다.

벤더링된 라이브러리를 업그레이드, 제거하거나 새로 추가하는 경우에는 `news/<library>.vendor.rst` 파일을 사용해 특별히 언급합니다. 이는 이 라이브러리를 가져오면서 생길 수 있는 기능, 버그 수정, 그 밖의 뉴스에 추가되는 것입니다. 라이브러리 이름을 키로 사용하므로 같은 라이브러리를 두 번 갱신해도 뉴스 파일 항목이 두 개 만들어지지 않습니다.

프로세스나 정책의 변경, 또는 그 밖에 코드와 관련 없지만 주목할 만한 변경은 `news/<name>.process.rst` 파일을 사용해 기록할 수 있습니다. 일반적으로는 사용하지 않지만, 버전 체계 변경이나 사용 중단 정책 갱신 같은 것에 사용할 수 있습니다.

## 브랜치 업데이트하기

작업하는 동안 로컬 main 브랜치를 주 pip 저장소의 `main` 브랜치에 맞춰 최신 상태로 업데이트해야 할 수 있습니다. 이 브랜치는 메인테이너가 풀 리퀘스트를 병합함에 따라 앞으로 나아갑니다. 프로젝트에서 작업하는 대부분의 사람은 다음 워크플로를 사용합니다.

다음 명령을 실행하면

```console
git remote -v
```

출력이 다음과 같이 나오도록 Git이 구성되어 있다고 가정합니다.

```console
origin  https://github.com/USERNAME/pip.git (fetch)
origin  https://github.com/USERNAME/pip.git (push)
upstream  https://github.com/pypa/pip.git (fetch)
upstream  https://github.com/pypa/pip.git (push)
```

위 예에서 `USERNAME`은 GitHub의 사용자 이름입니다.

먼저 주 pip 저장소인 `upstream`에서 최신 변경 사항을 가져옵니다.

```console
git fetch upstream
```

그런 다음 로컬 `main` 브랜치를 체크아웃하고 그 위에 변경 사항을 리베이스합니다.

```console
git checkout main
git rebase upstream/main
```

이 시점에 [병합 충돌을 해결](https://help.github.com/articles/resolving-a-merge-conflict-using-the-command-line)해야 할 수도 있습니다. 이 작업이 끝나면 방금 로컬 `main` 브랜치에 적용한 업데이트를 GitHub의 `origin` 저장소에 푸시합니다.

```console
git checkout main
git push origin main
```

이제 로컬 `main` 브랜치와 `origin` 저장소의 `main` 브랜치가 주 pip 저장소의 최신 변경 사항으로 업데이트되었습니다.

브랜치를 최신 상태로 유지하는 과정도 비슷합니다.

```console
git checkout awesome-feature
git fetch upstream
git rebase upstream/main
```

이제 브랜치가 업스트림 pip 저장소의 `main` 브랜치에 있는 최신 변경 사항으로 업데이트되었습니다.

브랜치에서 작업하는 동안 GitHub의 `origin`에 푸시하여 백업해 두는 것이 좋습니다. 브랜치를 푸시하려면 다음 명령을 실행하세요.

```console
git push origin awesome-feature
```

이 예에서 `<awesome-feature>`는 브랜치 이름입니다. 이렇게 하면 작업 중인 브랜치가 GitHub에 푸시되지만 PR은 만들어지지 않습니다.

브랜치를 `origin`에 푸시한 뒤 다시 업데이트해야 하는 경우에는 다음 명령을 실행해 변경 사항을 강제로 푸시해야 합니다.

```console
git push -f origin awesome-feature
```

`push` 뒤의 `-f`(또는 `--force`) 플래그는 로컬 브랜치의 업데이트로 `origin` 브랜치를 강제로 업데이트합니다. 브랜치에 열려 있는 PR이 있으면 강제 푸시가 PR을 업데이트합니다. (누군가가 PR에 변경을 요청했을 때 유용한 명령입니다.)

다음과 같은 오류 메시지가 나오면

```console
! [rejected]        awesome-feature -> awesome-feature (non-fast-forward)
error: failed to push some refs to 'https://github.com/USERNAME/pip.git'
hint: Updates were rejected because the tip of your current branch is behind
hint: its remote counterpart. Integrate the remote changes (e.g.
hint: 'git pull ...') before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```

`push -f`로 브랜치를 강제 푸시해 보세요.

주 pip 저장소의 `main` 브랜치는 자주 업데이트되므로, 브랜치에서 작업하는 동안 적어도 한 번은 브랜치를 업데이트해야 할 수 있습니다.

기여해 주셔서 감사합니다!

## 메인테이너 되기

공식 메인테이너가 되고 싶다면 도움을 주는 것부터 시작하세요.

첫 단계로 pip 이슈 트래커의 이슈를 분류(triage)해 주시는 것을 환영합니다. pip 메인테이너는 기여자가 어느 정도(아마 적어도 2-3개월) 활동하며 프로젝트에 긍정적으로 기여하면 분류 권한을 제공합니다. 이는 선택 사항이며, pip 메인테이너가 되려는 경우 적극 권장합니다.

나중에 준비가 되었다고 생각되면(아마 분류를 시작한 지 적어도 5개월 뒤) 메인테이너 중 한 명에게 연락하세요. 그러면 기존 메인테이너들의 투표가 시작됩니다.

참고

메인테이너가 되면 여러 플랫폼에 걸친 다양한 pip 관련 도구에 대한 접근 권한을 받아야 합니다. 메인테이너가 나중에 참고할 수 있도록 여기에 적어 둡니다.

- GitHub 푸시 접근 권한
- PyPI 게시 접근 권한
- CI 관리 권한
- ReadTheDocs 관리 권한
