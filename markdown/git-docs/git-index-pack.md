<!-- 원문: https://git-scm.com/docs/git-index-pack | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-index-pack(1)

## 이름

git-index-pack - 기존의 팩으로 묶인 아카이브에 대한 팩 인덱스 파일 만들기

## 개요

```text
git index-pack [-v] [-o <index-file>] [--[no-]rev-index] <pack-file>
git index-pack --stdin [--fix-thin] [--keep] [-v] [-o <index-file>]
                  [--[no-]rev-index] [<pack-file>]
```

## 설명

지정한 파일에서 팩으로 묶인 아카이브(.pack)를 읽고, 그에 대한 팩 인덱스 파일(.idx)을 만들며, 선택적으로 지정한 팩의 역인덱스(.rev)를 기록합니다. 그러면 팩으로 묶인 아카이브를 팩 인덱스와 함께 Git 저장소의 objects/pack/ 디렉터리에 넣을 수 있습니다.

## 옵션

`-v`

:   진행 상태를 포함하여 무슨 일이 일어나고 있는지 자세히 표시합니다.

-o &lt;index-file&gt;

:   생성된 팩 인덱스를 지정한 파일에 기록합니다. 이 옵션이 없으면 팩 인덱스 파일의 이름은 팩으로 묶인 아카이브 파일의 이름에서 .pack을 .idx로 바꾸어 구성됩니다(팩으로 묶인 아카이브의 이름이 .pack으로 끝나지 않으면 프로그램이 실패합니다).

`--rev-index`
`--no-rev-index`

:   이 플래그를 제공하면 주어진 팩에 해당하는 역인덱스(`.rev` 파일)를 생성합니다. `--verify`가 주어지면 기존 역인덱스가 올바른지 확인합니다. `pack.writeReverseIndex`보다 우선합니다.

`--stdin`

:   이 플래그를 제공하면 대신 표준 입력에서 팩을 읽은 다음 사본을 &lt;pack-file&gt;에 기록합니다. &lt;pack-file&gt;을 지정하지 않으면 팩 내용에서 결정된 기본 이름으로 현재 Git 저장소의 objects/pack/ 디렉터리에 팩이 기록됩니다. &lt;pack-file&gt;을 지정하지 않는 경우 이 프로세스와 *git repack* 사이의 경쟁 상태를 방지하기 위해 --keep을 사용하는 것을 고려하세요.

`--fix-thin`

:   델타화된 객체의 기반이 되는 제외된 객체를 팩에 추가하여, `git pack-objects --thin`(자세한 내용은 [git-pack-objects(1)](git-pack-objects.md) 참고)이 생성한 "얇은" 팩을 수정합니다. 이 옵션은 --stdin과 함께 사용할 때만 의미가 있습니다.

`--keep`

:   인덱스를 최종 대상으로 옮기기 전에 연결된 팩 파일에 대해 빈 .keep 파일을 생성합니다. 이 옵션은 보통 --stdin과 함께 사용할 때, 팩에 포함된 객체를 사용하도록 참조를 업데이트할 수 있게 되기 전에 동시에 실행되는 *git repack* 프로세스가 새로 만들어진 팩과 인덱스를 삭제하는 것을 방지하기 위해 필요합니다.

`--keep=<msg>`

:   --keep과 마찬가지로 인덱스를 최종 대상으로 옮기기 전에 .keep 파일을 생성합니다. 그러나 빈 파일을 생성하는 대신 `<msg>`와 그 뒤의 LF를 .keep 파일에 넣습니다. 나중에 모든 .keep 파일에서 `<msg>` 메시지를 검색하여 쓸모가 다한 파일을 찾을 수 있습니다.

`--index-version=<version>[,<offset>]`

:   테스트 스위트에서만 사용하도록 의도된 옵션입니다. 생성되는 팩 인덱스의 버전을 강제하고, 주어진 오프셋보다 위에 있는 객체에 64비트 인덱스 항목을 강제할 수 있게 합니다.

`--strict[=<msg-id>=<severity>…]`

:   팩에 손상된 객체나 링크가 있으면 오류와 함께 종료합니다. 쉼표로 구분된 `<msg-id>=<severity>` 목록을 선택적으로 전달하여 발생할 수 있는 일부 문제의 심각도를 변경할 수 있습니다. 예: `--strict=`"missingEmail=ignore,badTagName=error". `<msg-id>`와 `<severity>`의 가능한 값에 관한 자세한 내용은 [git-fsck(1)](git-fsck.md)에 있는 `fsck.<msg-id>` 구성 옵션 항목을 참고하세요.

`--progress-title`

:   내부 전용입니다.

    진행률 표시줄의 제목을 설정합니다. 제목은 기본적으로 "Receiving objects"이며, `--stdin`을 지정하면 "Indexing objects"입니다.

`--check-self-contained-and-connected`

:   팩에 손상된 링크가 있으면 오류와 함께 종료합니다. 내부 전용입니다.

`--fsck-objects[=<msg-id>=<severity>…]`

:   팩에 손상된 객체가 있으면 오류와 함께 종료하지만, `--strict`와 달리 손상된 링크에서는 실패하지 않습니다. 팩에 존재하지 않는 .gitmodules 블롭을 가리키는 트리가 있으면, 팩/idx 파일의 이름에 들어가는 해시 뒤에 (호출자가 확인할 수 있도록) 그 블롭의 해시를 출력합니다("참고" 절을 확인하세요).

    쉼표로 구분된 `<msg-id>=<severity>` 목록을 선택적으로 전달하여 발생할 수 있는 일부 문제의 심각도를 변경할 수 있습니다. 예: `--fsck-objects=`"missingEmail=ignore,badTagName=ignore". `<msg-id>`와 `<severity>`의 가능한 값에 관한 자세한 내용은 [git-fsck(1)](git-fsck.md)에 있는 `fsck.<msg-id>` 구성 옵션 항목을 참고하세요.

`--threads=<n>`

:   델타를 해석할 때 생성할 스레드의 수를 지정합니다. 이를 위해서는 index-pack이 pthreads와 함께 컴파일되어야 하며, 그렇지 않으면 이 옵션은 경고와 함께 무시됩니다. 이는 멀티프로세서 시스템에서 패킹 시간을 줄이기 위한 것입니다. 그러나 델타 검색 윈도우에 필요한 메모리의 양은 스레드 수만큼 곱해집니다. 0을 지정하면 Git이 CPU의 수를 자동으로 감지하고 최대 3개의 스레드를 사용합니다.

`--max-input-size=<size>`

:   팩이 &lt;size&gt;보다 크면 오류와 함께 종료합니다.

`--object-format=<hash-algorithm>`

:   팩에 대해 주어진 객체 형식(해시 알고리즘)을 지정합니다. 유효한 값은 *sha1*과 (활성화된 경우) *sha256*입니다. 기본값은 현재 저장소의 알고리즘(`extensions.objectFormat`으로 설정됨)이며, 값이 설정되지 않았거나 저장소 밖인 경우 *sha1*입니다.

    이 옵션은 --stdin과 함께 사용할 수 없습니다.

    참고: 현재 SHA-256 저장소와 SHA-1 저장소 사이에는 상호 운용성이 없습니다.

과거에는 이러한 상호 운용성 기능을 도입할 때 SHA-256 저장소에 하위 호환되지 않는 변경이 필요할 수 있다고 경고했습니다. 현재는 호환되는 변경만 예상합니다. 또한 그러한 변경이 필요한 것으로 밝혀지더라도, 현재의 Git으로 생성한 SHA-256 저장소는 데이터 손실 없이 향후 버전의 Git에서 사용할 수 있을 것으로 예상됩니다.

`--promisor[=<message>]`

:   팩 인덱스를 커밋하기 전에 이 팩에 대한 .promisor 파일을 생성합니다. 팩이 완전히 기록될 때까지 팩의 이름이 확정되지 않으므로 --fix-thin으로 프로미서 팩을 기록할 때 특히 유용합니다. `<message>`를 제공하면 나중에 참조할 수 있도록 그 내용이 .promisor 파일에 기록됩니다. 자세한 내용은 [부분 클론](https://github.com/git/git/blob/v2.98.0/Documentation/technical/partial-clone.adoc)을 참고하세요.

    또한 주어진 팩에 (저장소에 있는) 비프로미서 객체를 참조하는 객체가 있으면, 그 비프로미서 객체를 프로미서 팩으로 다시 묶습니다. 이는 저장소에 프로미서 객체를 통해 접근할 수 있는 비프로미서 객체가 있는 상황을 방지합니다.

    &lt;pack-file&gt;을 지정하지 않아야 합니다.

## 참고

인덱스가 생성되면 팩/idx 파일의 이름에 들어가는 해시가 표준 출력에 출력됩니다. --stdin도 함께 사용했으면 그 앞에 "pack\\t"가 붙거나, 새 .keep 파일이 성공적으로 생성된 경우 "keep\\t"가 붙습니다. 이는 위에서 언급한 *git repack*과의 경쟁을 방지하기 위한 잠금으로 사용된 .keep 파일을 제거하는 데 유용합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
