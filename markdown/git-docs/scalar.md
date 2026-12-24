<!-- 원문: https://git-scm.com/docs/scalar | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# scalar(1)

## 이름

scalar - 대규모 Git 저장소를 관리하는 도구

## 개요

```text
scalar clone [--single-branch] [--branch <main-branch>] [--full-clone]
        [--[no-]src] [--[no-]tags] [--[no-]maintenance] <url> [<enlistment>]
scalar list
scalar register [--[no-]maintenance] [<enlistment>]
scalar unregister [<enlistment>]
scalar run ( all | config | commit-graph | fetch | loose-objects | pack-files ) [<enlistment>]
scalar reconfigure [--maintenance=(enable|disable|keep)] [ --all | <enlistment> ]
scalar diagnose [<enlistment>]
scalar delete <enlistment>
```

## 설명

Scalar는 대규모 저장소에서 사용하도록 Git을 최적화하는 저장소 관리 도구입니다. Scalar는 고급 Git 설정을 구성하고, 백그라운드에서 저장소를 유지 관리하고, 네트워크로 전송되는 데이터를 줄이는 데 도움을 주어 성능을 향상합니다.

Scalar의 중요한 개념은 인리스트먼트(enlistment)입니다. 이는 프로젝트의 최상위 디렉터리로, 보통 Git 워크트리인 하위 디렉터리 `src/`가 들어 있습니다. 이렇게 하면 추적되는 파일(`src/` 안)과 빌드 산출물 같은 추적되지 않는 파일(`src/` 밖)을 분리하게 됩니다. 이름이 `src`가 아닌 기존 Git 워크트리를 Scalar에 등록하면 인리스트먼트는 워크트리와 같습니다.

`scalar` 명령은 여러 하위 명령을 구현하며, 옵션은 하위 명령에 따라 다릅니다. `clone`, `list`, `reconfigure --all`을 제외한 모든 하위 명령은 인리스트먼트 안에서 실행해야 합니다.

다음 옵션은 하위 명령 *앞에* 지정할 수 있습니다.

-C &lt;directory&gt;

:   하위 명령을 실행하기 전에 작업 디렉터리를 변경합니다. 이 옵션은 [git(1)](git.md)의 같은 옵션을 모방합니다.

-c &lt;key&gt;=&lt;value&gt;

:   지정한 하위 명령을 실행하는 동안 이 설정을 구성합니다. 이 옵션은 [git(1)](git.md)의 같은 옵션을 모방합니다.

## 명령

### 클론

clone [&lt;options&gt;] &lt;url&gt; [&lt;enlistment&gt;]

:   [git-clone(1)](git-clone.md)과 비슷하게 지정한 저장소를 클론합니다. 기본적으로 커밋 객체와 트리 객체만 클론됩니다. 완료되면 워크트리는 `<enlistment>/src`에 있습니다.

    희소 체크아웃 기능이 활성화되며(`--full-clone`으로 실행한 경우 제외), 최상위 디렉터리에 있는 파일만 존재합니다. 보고 싶은 디렉터리 집합을 넓히려면 `git sparse-checkout set`을, 모든 파일로 넓히려면 `git sparse-checkout disable`을 사용하세요(자세한 내용은 [git-sparse-checkout(1)](git-sparse-checkout.md) 참고). 희소 체크아웃 밖에 있는 하위 디렉터리는 `git ls-tree HEAD[:<directory>]`로 살펴볼 수 있습니다.

-b &lt;name&gt;
--branch &lt;name&gt;

:   클론한 저장소의 HEAD가 가리키는 브랜치를 체크아웃하는 대신 `<name>` 브랜치를 체크아웃합니다.

`--single-branch`
`--no-single-branch`

:   단일 브랜치의 끝까지 이어지는 이력만 클론합니다. 브랜치는 `--branch` 옵션으로 지정한 브랜치이거나, 원격 저장소의 `HEAD`가 가리키는 기본 브랜치입니다.

    이후 결과 저장소로 페치하면 처음 클론할 때 이 옵션을 사용한 브랜치의 원격 추적 브랜치만 업데이트됩니다. `--single-branch` 클론을 만들 때 원격 저장소의 HEAD가 어떤 브랜치도 가리키지 않았다면 원격 추적 브랜치는 만들어지지 않습니다.

`--src`
`--no-src`

:   기본적으로 `scalar clone`은 클론한 저장소를 `<entlistment>/src` 디렉터리 안에 둡니다. 클론한 저장소를 `<enlistment>` 디렉터리에 바로 두려면 `--no-src`를 사용하세요.

`--tags`
`--no-tags`

:   기본적으로 `scalar clone`은 원격 저장소가 알리는 태그 객체를 페치하며, 이후의 `git fetch` 명령도 마찬가지입니다. `scalar clone`에서 태그를 페치하지 않고, 앞으로도 태그를 페치하지 않도록 저장소를 구성하려면 `--no-tags`를 사용하세요. `--no-tags`로 클론한 뒤 태그를 페치하려면 `git fetch --tags`를 실행하세요.

`--full-clone`
`--no-full-clone`

:   기본적으로 희소 체크아웃이 초기화됩니다. 이 동작은 `--full-clone`으로 끌 수 있습니다.

`--maintenance`
`--no-maintenance`

:   기본적으로 `scalar clone`은 Git의 백그라운드 유지 관리 기능을 사용하도록 인리스트먼트를 구성합니다. 이 구성을 건너뛰려면 `--no-maintenance`를 사용하세요.

### List

list

:   현재 Scalar에 등록된 인리스트먼트를 나열합니다. 이 하위 명령은 인리스트먼트 안에서 실행하지 않아도 됩니다.

### Register

register [&lt;enlistment&gt;]

:   인리스트먼트의 저장소를 등록된 저장소 목록에 추가하고 백그라운드 유지 관리를 시작합니다. `<enlistment>`를 제공하지 않으면 현재 작업 디렉터리와 연결된 인리스트먼트가 등록됩니다.

    참고: 이 하위 명령을 이름이 `src/`인 워크트리에서 호출하면 그 부모 디렉터리가 Scalar 인리스트먼트로 간주됩니다. 워크트리의 이름이 `src/`가 *아니면* 워크트리 자체가 Scalar 인리스트먼트로 간주됩니다.

`--maintenance`
`--no-maintenance`

:   기본적으로 `scalar register`는 Git의 백그라운드 유지 관리 기능을 사용하도록 인리스트먼트를 구성합니다. 이 구성을 건너뛰려면 `--no-maintenance`를 사용하세요. 이 옵션은 다른 방법으로 이미 활성화되어 있는 유지 관리를 비활성화하지는 않습니다.

### Unregister

unregister [&lt;enlistment&gt;]

:   지정한 저장소를 Scalar에 등록된 저장소 목록에서 제거하고 예약된 백그라운드 유지 관리를 중지합니다.

### Run

scalar run ( all | config | commit-graph | fetch | loose-objects | pack-files ) [&lt;enlistment&gt;]

:   주어진 유지 관리 작업(`all`을 지정하면 모든 작업)을 실행합니다. `all`과 `config`를 제외하면 이 하위 명령은 단순히 [git-maintenance(1)](git-maintenance.md)에 작업을 넘깁니다(`fetch`는 `prefetch`에, `pack-files`는 `incremental-repack`에 대응).

    이 작업들은 저장소가 Scalar에 등록되는 즉시 예약된 유지 관리의 일부로 자동으로 실행됩니다. 따라서 이 하위 명령을 직접 실행할 필요는 없을 것입니다.

    `config` 작업은 Scalar에만 있는 것으로, 대규모 저장소에서 Git이 더 효율적으로 동작하게 하는 특정한 방침의 기본 설정을 모두 구성합니다. 이 작업은 `scalar clone`의 일부로 자동으로 실행되므로 명시적으로 호출할 필요가 거의 없습니다.

### Reconfigure

Scalar를 업그레이드한 후, 또는 Scalar 인리스트먼트의 구성이 어떤 이유로 손상되었거나 실수로 변경되었을 때, 이 하위 명령으로 인리스트먼트를 다시 구성할 수 있습니다.

`--all`

:   `--all`을 지정하면 `scalar.repo` 구성 키로 현재 Scalar에 등록되어 있는 모든 인리스트먼트를 다시 구성합니다. 최신 기능을 사용하려면 업그레이드할 때마다 이 옵션을 사용하세요.

`--maintenance=(enable|disable|keep)`

:   기본적으로 Scalar는 Git의 백그라운드 유지 관리 기능을 사용하도록 인리스트먼트를 구성합니다. 이는 이 옵션에 `enable` 값을 사용하는 것과 같습니다. 대상이 되는 각 인리스트먼트를 백그라운드 유지 관리에서 제거하려면 `disable` 값을 사용하세요. 이 저장소들의 백그라운드 유지 관리 구성을 그대로 두려면 'keep'을 사용하세요.

### Diagnose

diagnose [&lt;enlistment&gt;]

:   Scalar 문제를 보고할 때는 이 명령이 수집한 정보를 제공하면 도움이 될 때가 많습니다. 여기에는 로그와, 현재 인리스트먼트의 데이터 형태를 설명하는 특정 통계가 포함됩니다.

    이 명령의 출력은 `src` 디렉터리에 있는 워크트리에 인접한 디렉터리에 기록되는 `.zip` 파일입니다.

### Delete

delete &lt;enlistment&gt;

:   이 하위 명령을 사용하면 저장소를 등록 해제하면서 로컬 파일 시스템에서 기존 Scalar 인리스트먼트를 삭제할 수 있습니다.

## 권장 구성 값

`scalar clone`과 `scalar register`를 실행하면 대규모 저장소나 플랫폼 간 지원에 최적화되도록 특정 Git 구성 값이 설정됩니다. 이 옵션들은 대규모 저장소에 대해 알려진 가장 좋은 조언에 따라 새 Git 버전에서 업데이트되며, 사용자는 `scalar reconfigure [--all]`을 실행하여 최신 권장 사항을 적용할 수 있습니다.

이 절에서는 최신 버전에서 설정되는 구성 값의 근거를 나열합니다.

am.keepCR=true

:   이 설정은 Windows와 Windows가 아닌 플랫폼을 오가는 플랫폼 간 개발과, 특정 워크플로에서 캐리지 리턴(`\r`) 문자를 유지하는 데 중요합니다.

commitGraph.changedPaths=true

:   이 설정은 직렬화된 커밋 그래프를 계산하는 백그라운드 유지 관리 단계에서 변경된 경로의 블룸 필터(Bloom filter)도 저장하게 합니다. 이렇게 하면 파일 이력 명령이 빨라지며, 사용자는 포그라운드 명령을 실행하지 않고도 자동으로 이점을 누릴 수 있습니다.

commitGraph.generationVersion=1

:   성능상의 이유로 선호되는 버전은 2이지만, 기본값으로 버전 1을 사용하던 기존 사용자가 버전 2로 업그레이드하려면 특별한 주의가 필요합니다. 업그레이드 방안이 확고해지면 앞으로 바뀔 가능성이 높습니다.

core.autoCRLF=false

:   LF 줄 끝만 있을 때 CRLF 줄 끝을 추가하는 워크트리 파일 변환을 제거합니다. 이는 성능상의 이유로 제거됩니다. CRLF 줄 끝이 중요한 도구를 사용하는 저장소는 대신 필요한 파일을 해당 줄 끝으로 커밋해야 합니다.

core.logAllRefUpdates=true

:   모든 브랜치에서 reflog를 활성화합니다. 대규모 저장소에서는 성능 비용이 들지만, 사용자가 곤란한 상황에서 벗어나거나 전문가에게 지원을 받을 때 중요한 데이터 원천이 되는 경우가 많습니다.

core.safeCRLF=false

:   `core.autoCRLF=false`와 비슷하게, CRLF 변환을 되돌릴 수 있는지에 관한 검사를 비활성화합니다. 이는 성능 향상을 위한 것이지만, 사용자가 `core.autoCRLF`를 다시 활성화하면 위험할 수 있습니다.

credential.https://dev.azure.com.useHttpPath=true

:   이 설정은 Azure DevOps의 웹 URL에 대해서만 `credential.useHttpPath` 기능을 활성화합니다. 이는 여러 조직, 따라서 여러 자격 증명 토큰을 사용하여 해당 서비스와 상호 작용하는 사용자에게 중요합니다.

feature.experimental=false

:   이 기능 구성으로 묶인 "실험적" 최적화를 비활성화합니다. 가치 있는 모든 최적화는 Scalar 구성에서도 명시적으로 설정되며, 차이가 있다면 의도된 것이라고 봅니다. 주목할 만한 차이로는, 클라이언트 중심의 Scalar 저장소에서는 비활성화되는 여러 비트맵 관련 구성 옵션이 있습니다.

feature.manyFiles=false

:   이 기능 구성으로 묶인 "많은 파일" 최적화를 비활성화합니다. 가치 있는 모든 최적화는 Scalar 구성에서도 명시적으로 설정되며, 차이가 있다면 의도된 것이라고 봅니다.

fetch.showForcedUpdates=false

:   `git fetch`가 끝날 때 참조 업데이트가 강제 업데이트(이전 위치가 최신 위치에서 도달 가능하지 않은 업데이트)였는지 사용자에게 알리는 검사를 비활성화합니다. 이 검사는 대규모 저장소에서 비용이 매우 클 수 있으므로 비활성화하고 조언 메시지로 대체합니다. 이 조언 메시지를 비활성화하려면 `advice.fetchShowForcedUpdates=false`로 설정하세요.

fetch.unpackLimit=1

:   이 설정은 서버에서 팩 파일을 다운로드할 때 Git이 이를 느슨한 객체로 풀지 않도록 합니다. 기본 제한 100은 팩 파일이 너무 많아져 생기는 성능 문제를 방지하기 위한 것이었지만, Scalar는 백그라운드 유지 관리를 사용하여 팩 파일을 묶고 multi-pack-index로 관리하므로 이 문제가 없습니다.

fetch.writeCommitGraph=false

:   이 구성 설정은 사용자가 페치할 때 커밋 그래프 파일을 자동으로 업데이트하도록 돕기 위해 만들어졌습니다. 그러나 이 작업은 포그라운드 페치와 풀에 시간을 더하므로, Scalar는 대신 백그라운드 유지 관리로 이 기능을 처리합니다.

gc.auto=0

:   Scalar는 백그라운드 유지 관리를 사용하여 저장소 데이터를 좋은 상태로 유지하므로 자동 가비지 컬렉션을 비활성화합니다.

gui.GCWarning=false

:   Scalar는 `gc.auto=0`을 설정하여 가비지 컬렉션을 비활성화하므로 `git-gui` 도구가 이 설정에 대해 경고하기 시작할 수 있습니다. Scalar의 백그라운드 유지 관리 구성에서는 이 경고가 의미 없으므로 경고를 비활성화합니다.

index.skipHash=true

:   인덱스를 기록할 때 인덱스 내용의 해시 계산을 비활성화합니다. 이는 특히 큰 인덱스 파일에서 성능에 도움이 됩니다.

index.threads=true

:   병렬 인덱스 읽기를 활성화하는 `core.preloadIndex`의 기본값에 따라, 인덱스를 읽을 때 사용할 스레드 수를 자동으로 감지하도록 Git에 지시합니다. 이 명시적 설정은 병렬 인덱스 읽기 속도를 높이기 위해 `index.recordOffsetTable=true`도 활성화합니다.

index.version=4

:   이 인덱스 버전은 경로 이름에 압축을 추가하여 대규모 저장소에서 인덱스의 크기를 크게 줄입니다. 이는 중요한 성능 향상입니다.

log.excludeDecoration=refs/prefetch/\*

:   Scalar는 `incremental` 전략으로 백그라운드 유지 관리를 활성화하므로, 이 설정은 백그라운드 사전 페치 작업이 저장한 참조로 `git log` 출력이 지저분해지는 것을 방지합니다.

merge.renames=true

:   대규모 저장소에서 병합을 계산할 때는 결과가 올바르게 검증될 가능성을 최대화하기 위해 이름 변경을 감지하는 것이 특히 중요합니다. 로컬에서 병합을 수행하는 사용자는 (풀 요청 등을 통한) 서버 측 병합에서 충돌이 발생했기 때문에 그렇게 하는 경우가 많습니다. 이것은 기본 설정이지만, 사용자가 성능상의 이유로 설정할 수 있는 `diff.renames`의 잠재적인 변경을 재정의하기 위해 특별히 설정합니다.

merge.stat=false

:   병합을 계산한 후의 diff 출력을 비활성화합니다. 대규모 저장소에서 `git merge`의 성능을 향상하면서 번잡한 출력을 줄입니다.

pack.useBitmaps=false

:   팩 파일에 딸린 `.bitmap` 파일의 사용을 비활성화합니다. 비트맵 파일은 클라이언트 측이 아니라 서버 측 사용에 최적화되어 있습니다. Scalar는 사용자가 실수로 `.bitmap` 파일을 만들었을 때 발생할 수 있는 일부 성능 문제를 피하기 위해 이를 비활성화합니다.

pack.usePathWalk=true

:   `git pack-objects`의 `--path-walk` 옵션을 기본적으로 활성화합니다. 이렇게 하면 `git push`와 기타 리팩 작업에서 생성되는 팩 파일의 계산과 압축 속도를 높일 수 있습니다.

receive.autoGC=false

:   `gc.auto`와 비슷하게, 백그라운드 유지 관리를 우선하여 이 설정을 비활성화합니다.

status.aheadBehind=false

:   `git status` 명령 중에 보통 수행되는 앞섬/뒤처짐(ahead/behind) 계산을 비활성화합니다. 사용자가 이 정보를 무시하는 경우가 많지만, 하루에 수천 개의 커밋을 받는 대규모 저장소에서는 계산 비용이 클 수 있습니다. 이 계산은 조언 메시지로 대체되며, 조언 메시지는 `advice.statusAheadBehind` 구성을 비활성화하여 끌 수 있습니다.

다음 설정은 사용 중인 플랫폼에 따라 다릅니다.

core.untrackedCache=(true|false)

:   추적되지 않는 파일 캐시 기능은 대규모 저장소의 성능 향상에 중요하지만, Windows 파일 시스템에서 몇 가지 버그가 나타났습니다. 따라서 다른 플랫폼에서는 설정하고 Windows에서는 비활성화합니다.

http.sslBackend=schannel

:   Windows에서 `openssl` 백엔드는 특정 유형의 원격 제공자 및 인증서 유형과 관련해 몇 가지 문제가 있습니다. 이러한 흔한 문제를 피하기 위해 기본 설정을 재정의합니다.

## 함께 보기

[git-clone(1)](git-clone.md), [git-maintenance(1)](git-maintenance.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
