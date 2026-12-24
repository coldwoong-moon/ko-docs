<!-- 원문: https://git-scm.com/book/en/v2/Appendix-C%3A-Git-Commands-Plumbing-Commands | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# Plumbing 명령어

이 책에서는 저수준 Plumbing 명령어도 많이 소개한다.

[Pull Request의 Ref](../github/maintaining-a-project.md#_pr_refs)에서는 서버에 있는 저수준 Ref를 조회하는 `ls-remote` 명령을 소개한다.

[수동으로 Merge 하기](../git-tools/advanced-merging.md#_manual_remerge)와 [Rerere](../git-tools/rerere.md), [Index](../git-tools/reset-demystified.md#_the_index)에서 사용하는 `ls-files` 는 Staging Area의 저수준 모습을 보여준다.

`rev-parse` 명령은 가리키는 개체의 SHA-1 값을 보여준다. [브랜치로 가리키기](../git-tools/revision-selection.md#_branch_references)에서 다룬다.

저수준 명령인 Plumbing 명령은 거의 [Git의 내부](../git-internals/index.md)에서 설명한다. Plumbing 명령에는 이 장에서만 설명하려고 했다.
다른 장에서는 최대한 Plumbing 명령어는 사용하지 않으려고 노력했다.
