<!-- 원문: https://git-scm.com/docs/git-fsck | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-fsck(1)

## 이름

git-fsck - 데이터베이스에 있는 객체의 연결성과 유효성 검증하기

## 개요

```text
git fsck [--tags] [--root] [--unreachable] [--cache] [--no-reflogs]
         [--[no-]full] [--strict] [--verbose] [--lost-found]
         [--[no-]dangling] [--[no-]progress] [--connectivity-only]
         [--[no-]name-objects] [--[no-]references] [<object>…]
```

## 설명

데이터베이스에 있는 객체의 연결성과 유효성을 검증합니다.

## 옵션

`<object>`

:   도달 불가능성 추적의 헤드로 취급할 객체입니다.

    객체가 주어지지 않으면 *git fsck*는 기본적으로 인덱스 파일, `refs` 네임스페이스의 모든 SHA-1 참조, 그리고 (--no-reflogs가 주어지지 않는 한) 모든 reflog를 헤드로 사용합니다.

`--unreachable`

:   존재하지만 어떤 참조 노드에서도 도달할 수 없는 객체를 출력합니다.

`--dangling`
`--no-dangling`

:   존재하지만 *직접* 사용되는 일이 없는 객체를 출력합니다(기본값). 출력에서 이 정보를 생략하려면 `--no-dangling`을 사용할 수 있습니다.

`--root`

:   루트 노드를 보고합니다.

`--tags`

:   태그를 보고합니다.

`--cache`

:   인덱스에 기록된 모든 객체도 도달 불가능성 추적의 헤드 노드로 간주합니다.

`--no-reflogs`

:   reflog의 항목에서만 참조되는 커밋을 도달 가능한 것으로 간주하지 않습니다. 이 옵션은 이전에는 참조에 있었지만 지금은 없고, 해당 reflog에는 여전히 있는 커밋을 검색하기 위한 용도로만 사용됩니다.

`--full`

:   GIT_OBJECT_DIRECTORY($GIT_DIR/objects)의 객체뿐만 아니라, GIT_ALTERNATE_OBJECT_DIRECTORIES 또는 $GIT_DIR/objects/info/alternates에 나열된 대체 객체 풀에서 발견된 객체와, $GIT_DIR/objects/pack 및 대체 객체 풀의 해당 pack 하위 디렉터리에서 발견된 팩으로 묶인 Git 아카이브의 객체도 검사합니다. 이제 이것이 기본값이며, --no-full로 끌 수 있습니다.

`--connectivity-only`

:   도달 가능한 객체의 연결성만 검사하여, 도달 가능한 태그, 커밋 또는 트리가 참조하는 모든 객체가 존재하는지 확인합니다. 블롭을 전혀 읽지 않음으로써 작업 속도를 높입니다(다만 참조된 블롭이 존재하는지는 여전히 검사합니다). 커밋과 트리의 손상은 감지하지만 의미론적 검사(예: 형식 오류)는 하지 않습니다. 블롭 객체의 손상은 전혀 감지되지 않습니다.

    도달할 수 없는 태그, 커밋, 트리에도 접근하여 댕글링(dangling) 이력 구간의 끝을 찾습니다. 이 출력에 관심이 없고 속도를 더 높이고 싶다면 `--no-dangling`을 사용하세요.

`--strict`

:   더 엄격한 검사를 활성화합니다. 구체적으로는 이전 버전의 Git이 생성한 g+w 비트가 설정된 상태로 기록된 파일 모드를 잡아냅니다. Linux 커널, Git 자체, sparse 저장소를 비롯한 기존 저장소에는 이 검사에 걸리는 오래된 객체가 있지만, 새 프로젝트는 이 플래그로 검사하는 것이 좋습니다.

`--verbose`

:   자세한 출력을 표시합니다.

`--lost-found`

:   댕글링 객체를 유형에 따라 .git/lost-found/commit/ 또는 .git/lost-found/other/에 기록합니다. 객체가 블롭이면 객체 이름이 아니라 내용이 파일에 기록됩니다.

`--name-objects`

:   도달 가능한 객체의 이름을 표시할 때, SHA-1에 더해 객체에 **어떻게** 도달할 수 있는지 설명하는 이름도 [git-rev-parse(1)](git-rev-parse.md)과 호환되는 형식으로 표시합니다. 예: `HEAD@{1234567890}`~25^2:src/

`--progress`
`--no-progress`

:   표준 오류 스트림이 터미널에 연결되어 있으면 --no-progress나 --verbose를 지정하지 않는 한 기본적으로 진행 상태가 표준 오류 스트림에 보고됩니다. --progress는 표준 오류 스트림이 터미널로 향하지 않더라도 진행 상태를 강제로 표시합니다.

`--references`
`--no-references`

:   *git refs verify*를 통해 참조 데이터베이스의 일관성을 검사할지 제어합니다. 자세한 내용은 [git-refs(1)](git-refs.md)를 참고하세요. 기본값은 참조 데이터베이스를 검사하는 것입니다.

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

fsck.&lt;msg-id&gt;

:   fsck 중에 git은 현재 버전의 git이라면 생성하지 않을, 그리고 `transfer.fsckObjects`가 설정되어 있다면 네트워크로 전송되지 않을 레거시 데이터의 문제를 발견할 수 있습니다. 이 기능은 그런 데이터가 들어 있는 레거시 저장소로 작업하는 것을 지원하기 위한 것입니다.

    `fsck.<msg-id>` 설정은 [git-fsck(1)](#)가 읽지만, 그런 데이터의 푸시를 받아들이려면 대신 `receive.fsck.<msg-id>`를, 클론하거나 페치하려면 `fetch.fsck.<msg-id>`를 설정하세요.

    이 문서의 나머지 부분에서는 간결함을 위해 `fsck.*`를 설명하지만, 해당하는 `receive.fsck.*`와 `fetch.fsck.*` 변수에도 똑같이 적용됩니다.

    `color.ui`나 `core.editor` 같은 변수와 달리, `receive.fsck.<msg-id>`와 `fetch.fsck.<msg-id>` 변수는 설정되어 있지 않아도 `fsck.<msg-id>` 구성으로 대체되지 않습니다. 서로 다른 상황에서 같은 fsck 설정을 균일하게 구성하려면 세 가지를 모두 같은 값으로 설정해야 합니다.

    `fsck.<msg-id>`가 설정되어 있으면 `fsck.<msg-id>` 설정을 구성하여 오류를 경고로, 경고를 오류로 바꿀 수 있습니다. 여기서 `<msg-id>`는 fsck 메시지 ID이고 값은 `error`, `warn`, `ignore` 중 하나입니다. 편의를 위해 fsck는 오류/경고 앞에 메시지 ID를 붙입니다. 예를 들어 "missingEmail: invalid author/committer line - missing email"은 `fsck.missingEmail = ignore`를 설정하면 그 문제가 숨겨진다는 뜻입니다.

    일반적으로 문제가 있는 객체들이 공유하는 손상의 종류를 나열하여 무시하기보다는 `fsck.skipList`로 문제가 있는 기존 객체를 열거하는 편이 좋습니다. 전자의 방법을 쓰면 같은 손상이 새로 발생해도 알아차리지 못하기 때문입니다.

    알 수 없는 `fsck.<msg-id>` 값을 설정하면 fsck가 중단되지만, `receive.fsck.<msg-id>`와 `fetch.fsck.<msg-id>`에 같은 일을 하면 git은 경고만 합니다.

    지원되는 `<msg-id>` 값은 [git-fsck(1)](#)의 `Fsck Messages` 절을 참고하세요.

fsck.skipList

:   치명적이지 않은 방식으로 손상된 것으로 알려져 무시해야 하는 객체 이름의 목록(즉, 한 줄에 하나의 축약되지 않은 SHA-1)이 있는 경로입니다. Git 2.20 이상 버전에서는 주석(*#*), 빈 줄, 앞뒤 공백이 무시됩니다. 이전 버전에서는 한 줄에 하나의 SHA-1이 아닌 것은 모두 오류가 됩니다.

    이 기능은 유효하지 않은 커미터 이메일 주소처럼 무시해도 안전한 오류가 초기 커밋에 들어 있더라도 오래된 프로젝트를 받아들여야 할 때 유용합니다. 참고: 손상된 객체는 이 설정으로 건너뛸 수 없습니다.

    `fsck.<msg-id>`와 마찬가지로 이 변수에는 해당하는 `receive.fsck.skipList`와 `fetch.fsck.skipList` 변형이 있습니다.

    `color.ui`나 `core.editor` 같은 변수와 달리, `receive.fsck.skipList`와 `fetch.fsck.skipList` 변수는 설정되어 있지 않아도 `fsck.skipList` 구성으로 대체되지 않습니다. 서로 다른 상황에서 같은 fsck 설정을 균일하게 구성하려면 세 가지를 모두 같은 값으로 설정해야 합니다.

    이전 버전의 Git(2.20 이전)에서는 객체 이름 목록을 정렬해야 한다고 문서화했습니다. 이는 결코 요구 사항이 아니었습니다. 객체 이름은 어떤 순서로든 나타날 수 있었지만, 목록을 읽을 때 내부 이진 탐색 구현을 위해 목록이 정렬되어 있는지 추적했고, 이미 정렬된 목록이면 일부 작업을 줄일 수 있었습니다. 목록이 엄청나게 크지 않다면 일부러 미리 정렬할 이유는 없었습니다. Git 버전 2.20 이후에는 대신 해시 구현을 사용하므로 이제 목록을 미리 정렬할 이유가 없습니다.

## 논의

git-fsck는 SHA-1과 일반적인 객체의 온전성을 검사하고, 그 결과로 얻은 도달 가능성과 그 밖의 모든 것을 완전히 추적합니다. 발견한 모든 손상(누락되거나 잘못된 객체)을 출력하며, `--unreachable` 플래그를 사용하면 존재하지만 지정한 헤드 노드(또는 위에서 언급한 기본 집합) 중 어느 것에서도 도달할 수 없는 객체도 출력합니다.

손상된 객체는 백업이나 다른 아카이브에서 찾아야 합니다(즉, 손상된 객체를 제거하고, 손상된 객체를 다른 누군가가 가지고 있기를 기대하며 다른 사이트와 *rsync*를 수행할 수 있습니다).

core.commitGraph가 true이면 *git commit-graph verify*를 사용하여 commit-graph 파일도 검사합니다. [git-commit-graph(1)](git-commit-graph.md)를 참고하세요.

## 추출된 진단

unreachable &lt;type&gt; &lt;object&gt;

:   &lt;type&gt; 유형의 객체 &lt;object&gt;가 확인한 어떤 트리나 커밋에서도 실제로 직접 또는 간접적으로 참조되지 않습니다. 이는 지정하지 않은 다른 루트 노드가 있거나 트리가 손상되었음을 의미할 수 있습니다. 빠뜨린 루트 노드가 없다면, 도달할 수 없는 노드는 사용할 수 없으므로 삭제해도 됩니다.

missing &lt;type&gt; &lt;object&gt;

:   &lt;type&gt; 유형의 객체 &lt;object&gt;가 참조되지만 데이터베이스에 존재하지 않습니다.

dangling &lt;type&gt; &lt;object&gt;

:   &lt;type&gt; 유형의 객체 &lt;object&gt;가 데이터베이스에 존재하지만 *직접* 사용되는 일이 없습니다. 댕글링 커밋은 루트 노드일 수 있습니다.

hash mismatch &lt;object&gt;

:   데이터베이스에 해시가 객체 데이터베이스 값과 일치하지 않는 객체가 있습니다. 이는 심각한 데이터 무결성 문제를 나타냅니다.

## FSCK 메시지

다음은 `git fsck`가 감지하는 오류의 유형과 각 오류의 의미를 기본 심각도와 함께 나열한 것입니다. "(FATAL)"로 표시된 것을 제외한 오류의 심각도는 해당하는 `fsck.<msg-id>` 구성 변수를 설정하여 조정할 수 있습니다.

`badDate`

:   (ERROR) 작성자/커미터 줄의 날짜 형식이 잘못되었습니다.

`badDateOverflow`

:   (ERROR) 작성자/커미터 줄의 날짜 값이 잘못되었습니다.

`badEmail`

:   (ERROR) 작성자/커미터 줄의 이메일 형식이 잘못되었습니다.

`badFilemode`

:   (INFO) 트리에 잘못된 파일 모드 항목이 있습니다.

`badGpgsig`

:   (ERROR) 태그에 잘못된(잘린) 서명(예: `gpgsig`) 헤더가 있습니다.

`badHeadTarget`

:   (ERROR) `HEAD` 참조가 브랜치를 가리키지 않는 심볼릭 참조입니다.

`badHeaderContinuation`

:   (ERROR) 연속 헤더(예: `gpgsig`의 연속 헤더)가 예기치 않게 잘렸습니다.

`badName`

:   (ERROR) 작성자/커미터 이름이 비어 있습니다.

`badObjectSha1`

:   (ERROR) 객체의 sha1이 잘못되었습니다.

`badPackedRefEntry`

:   (ERROR) "packed-refs" 파일에 잘못된 항목이 있습니다.

`badPackedRefHeader`

:   (ERROR) "packed-refs" 파일에 잘못된 헤더가 있습니다.

`badParentSha1`

:   (ERROR) 커밋 객체에 잘못된 부모 sha1이 있습니다.

`badRefContent`

:   (ERROR) 참조의 내용이 잘못되었습니다.

`badRefFiletype`

:   (ERROR) 참조의 파일 유형이 잘못되었습니다.

`badRefName`

:   (ERROR) 참조의 형식이 잘못되었습니다.

`badRefOid`

:   (ERROR) 참조가 잘못된 객체 ID를 가리킵니다.

`badReferentName`

:   (ERROR) 심볼릭 참조의 참조 대상 이름이 잘못되었습니다.

`badReftableTableName`

:   (WARN) reftable 테이블의 이름이 잘못되었습니다.

`badTagName`

:   (INFO) 태그의 형식이 잘못되었습니다.

`badTimezone`

:   (ERROR) 작성자/커미터 줄에서 잘못된 시간대를 발견했습니다.

`badTree`

:   (ERROR) 트리를 구문 분석할 수 없습니다.

`badTreeSha1`

:   (ERROR) 트리의 형식이 잘못되었습니다.

`badType`

:   (ERROR) 잘못된 객체 유형을 발견했습니다.

`duplicateEntries`

:   (ERROR) 트리에 중복된 파일 항목이 있습니다.

`emptyName`

:   (WARN) 경로에 빈 이름이 있습니다.

`emptyPackedRefsFile`

:   (INFO) "packed-refs" 파일이 비어 있습니다. 이 오류가 보이면 [git@vger.kernel.org](mailto:git@vger.kernel.org) 메일링 리스트에 보고해 주세요. 아주 초기 버전의 Git만 이러한 빈 "packed_refs" 파일을 생성했을 것이므로, 향후 이 규칙을 강화할 수 있습니다.

`extraHeaderEntry`

:   (IGNORE) `tagger` 뒤에 추가 헤더가 있습니다.

`fullPathname`

:   (WARN) 경로에 "/"로 시작하는 전체 경로가 있습니다.

`gitattributesBlob`

:   (ERROR) `.gitattributes`에서 블롭이 아닌 것을 발견했습니다.

`gitattributesLarge`

:   (ERROR) `.gitattributes` 블롭이 너무 큽니다.

`gitattributesLineLength`

:   (ERROR) `.gitattributes` 블롭에 너무 긴 줄이 있습니다.

`gitattributesMissing`

:   (ERROR) `.gitattributes` 블롭을 읽을 수 없습니다.

`gitattributesSymlink`

:   (INFO) `.gitattributes`가 심볼릭 링크입니다.

`gitignoreSymlink`

:   (INFO) `.gitignore`가 심볼릭 링크입니다.

`gitmodulesBlob`

:   (ERROR) `.gitmodules`에서 블롭이 아닌 것을 발견했습니다.

`gitmodulesLarge`

:   (ERROR) `.gitmodules` 파일이 구문 분석하기에 너무 큽니다.

`gitmodulesMissing`

:   (ERROR) `.gitmodules` 블롭을 읽을 수 없습니다.

`gitmodulesName`

:   (ERROR) 서브모듈 이름이 잘못되었습니다.

`gitmodulesParse`

:   (INFO) `.gitmodules` 블롭을 구문 분석할 수 없었습니다.

`gitmodulesPath`

:   (ERROR) `.gitmodules` 경로가 잘못되었습니다.

`gitmodulesSymlink`

:   (ERROR) `.gitmodules`가 심볼릭 링크입니다.

`gitmodulesUpdate`

:   (ERROR) 잘못된 서브모듈 업데이트 설정을 발견했습니다.

`gitmodulesUrl`

:   (ERROR) 잘못된 서브모듈 url을 발견했습니다.

`hasDot`

:   (WARN) 트리에 .이라는 이름의 항목이 있습니다.

`hasDotdot`

:   (WARN) 트리에 `..`이라는 이름의 항목이 있습니다.

`hasDotgit`

:   (WARN) 트리에 `.git`이라는 이름의 항목이 있습니다.

`largePathname`

:   (WARN) 트리에 매우 긴 경로 이름을 가진 항목이 있습니다. `fsck.largePathname`의 값에 콜론이 포함되어 있으면 그 값이 허용되는 최대 길이로 사용됩니다(예: "warn:10"은 11바이트 이상인 모든 경로 구성 요소에 대해 경고합니다). 기본값은 4096입니다.

`mailmapSymlink`

:   (INFO) `.mailmap`이 심볼릭 링크입니다.

`missingAuthor`

:   (ERROR) 작성자가 누락되었습니다.

`missingCommitter`

:   (ERROR) 커미터가 누락되었습니다.

`missingEmail`

:   (ERROR) 작성자/커미터 줄에 이메일이 누락되었습니다.

`missingNameBeforeEmail`

:   (ERROR) 작성자/커미터 줄의 이메일 앞에 이름이 누락되었습니다.

`missingObject`

:   (ERROR) 태그 객체에 `object` 줄이 누락되었습니다.

`missingSpaceBeforeDate`

:   (ERROR) 작성자/커미터 줄의 날짜 앞에 공백이 누락되었습니다.

`missingSpaceBeforeEmail`

:   (ERROR) 작성자/커미터 줄의 이메일 앞에 공백이 누락되었습니다.

`missingTag`

:   (ERROR) 태그 객체의 `type` 줄 뒤에서 예기치 않게 끝났습니다.

`missingTagEntry`

:   (ERROR) 태그 객체에 `tag` 줄이 누락되었습니다.

`missingTaggerEntry`

:   (INFO) 태그 객체에 `tagger` 줄이 누락되었습니다.

`missingTree`

:   (ERROR) 커밋 객체에 `tree` 줄이 누락되었습니다.

`missingType`

:   (ERROR) 태그 객체의 `type` 줄에 있는 유형 값이 잘못되었습니다.

`missingTypeEntry`

:   (ERROR) 태그 객체에 `type` 줄이 누락되었습니다.

`multipleAuthors`

:   (ERROR) 커밋에서 여러 개의 작성자 줄을 발견했습니다.

`nulInCommit`

:   (WARN) 커밋 객체 본문에서 NUL 바이트를 발견했습니다.

`nulInHeader`

:   (FATAL) 객체 헤더에 NUL 바이트가 있습니다.

`nullSha1`

:   (WARN) 트리에 null sha1을 가리키는 항목이 있습니다.

`packedRefEntryNotTerminated`

:   (ERROR) "packed-refs" 파일에 줄바꿈으로 끝나지 않는 항목이 있습니다.

`packedRefUnsorted`

:   (ERROR) "packed-refs" 파일이 정렬되어 있지 않습니다.

`refMissingNewline`

:   (INFO) 줄바꿈(LF)으로 끝나지 않는 느슨한 참조(loose ref)입니다. 유효한 Git 구현은 이러한 느슨한 참조 파일을 생성한 적이 없으므로, 향후 오류가 될 수 있습니다. 어떤 도구가 그런 파일을 생성했는지 알아야 하므로 이 오류가 보이면 [git@vger.kernel.org](mailto:git@vger.kernel.org) 메일링 리스트에 보고해 주세요.

`symlinkRef`

:   (INFO) 심볼릭 링크가 심볼릭 참조로 사용되었습니다. 심볼릭 링크를 심볼릭 참조로 생성하는 지원을 제거할 수 있는지 평가하고 있으므로, 이 오류가 보이면 [git@vger.kernel.org](mailto:git@vger.kernel.org) 메일링 리스트에 보고해 주세요.

`symrefTargetIsNotARef`

:   (INFO) 심볼릭 참조의 대상이 루트 참조도 아니고 "refs/"로 시작하는 참조도 아닙니다. `git symbolic-ref`를 사용하여 "ref" 밖의 참조 대상을 가리키는 심볼릭 참조를 생성하는 것을 허용하지만, 향후 규칙을 강화할 수 있습니다. 어떤 도구가 그런 파일을 생성했는지 알아야 하므로 이 오류가 보이면 [git@vger.kernel.org](mailto:git@vger.kernel.org) 메일링 리스트에 보고해 주세요.

`trailingRefContent`

:   (INFO) 느슨한 참조 뒤에 추가 내용이 있습니다. 유효한 Git 구현은 이러한 느슨한 참조 파일을 생성한 적이 없으므로, 향후 오류가 될 수 있습니다. 어떤 도구가 그런 파일을 생성했는지 알아야 하므로 이 오류가 보이면 [git@vger.kernel.org](mailto:git@vger.kernel.org) 메일링 리스트에 보고해 주세요.

`treeNotSorted`

:   (ERROR) 트리가 올바르게 정렬되어 있지 않습니다.

`unknownType`

:   (ERROR) 알 수 없는 객체 유형을 발견했습니다.

`unterminatedHeader`

:   (FATAL) 객체 헤더에 줄 끝이 누락되었습니다.

`zeroPaddedDate`

:   (ERROR) 작성자/커미터 줄에서 0으로 채워진 날짜를 발견했습니다.

`zeroPaddedFilemode`

:   (WARN) 트리에서 0으로 채워진 파일 모드를 발견했습니다.

## 환경 변수

GIT_OBJECT_DIRECTORY

:   객체 데이터베이스 루트(보통 $GIT_DIR/objects)를 지정하는 데 사용됩니다.

GIT_INDEX_FILE

:   인덱스의 인덱스 파일을 지정하는 데 사용됩니다.

GIT_ALTERNATE_OBJECT_DIRECTORIES

:   추가 객체 데이터베이스 루트(보통 설정되지 않음)를 지정하는 데 사용됩니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
