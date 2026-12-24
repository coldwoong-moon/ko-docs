<!-- 원문: https://www.postgresql.org/docs/19/custom-scan-path.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 60.1. 사용자 정의 스캔 경로 만들기 {#CUSTOM-SCAN-PATH}

사용자 정의 스캔 제공자는 일반적으로 다음 훅을 설정하여 기본 릴레이션에 대한 경로를 추가합니다. 이 훅은 코어 코드가 해당 릴레이션에 대해 생성할 수 있는 모든 접근 경로를 생성한 뒤에 호출됩니다(Gather 경로와 Gather Merge 경로는 제외됩니다. 이 경로들은 훅이 추가한 부분 경로를 사용할 수 있도록 이 호출 뒤에 만들어집니다).

```text
typedef void (*set_rel_pathlist_hook_type) (PlannerInfo *root,
                                            RelOptInfo *rel,
                                            Index rti,
                                            RangeTblEntry *rte);
extern PGDLLIMPORT set_rel_pathlist_hook_type set_rel_pathlist_hook;
```

이 훅 함수를 사용하여 코어 시스템이 생성한 경로를 검사, 수정, 제거할 수도 있지만, 사용자 정의 스캔 제공자는 일반적으로 `CustomPath` 객체를 생성하고 `add_path`를 사용하여, 부분 경로이면 `add_partial_path`를 사용하여 `rel`에 추가하는 일로만 역할을 한정합니다. 사용자 정의 스캔 제공자는 `CustomPath` 객체를 초기화할 책임이 있으며, 이 객체는 다음과 같이 선언됩니다.

```text
typedef struct CustomPath
{
    Path      path;
    uint32    flags;
    List     *custom_paths;
    List     *custom_restrictinfo;
    List     *custom_private;
    const CustomPathMethods *methods;
} CustomPath;
```

`path`는 다른 경로와 마찬가지로 행 수 추정값, 시작 비용과 총 비용, 이 경로가 제공하는 정렬 순서를 포함하여 초기화해야 합니다. `flags`는 비트 마스크로, 스캔 제공자가 특정한 선택적 기능을 지원할 수 있는지 지정합니다. 사용자 정의 경로가 역방향 스캔을 지원할 수 있으면 `flags`에 `CUSTOMPATH_SUPPORT_BACKWARD_SCAN`을, 표시(mark)와 복원(restore)을 지원할 수 있으면 `CUSTOMPATH_SUPPORT_MARK_RESTORE`를, 프로젝션을 수행할 수 있으면 `CUSTOMPATH_SUPPORT_PROJECTION`을 포함해야 합니다. (`CUSTOMPATH_SUPPORT_PROJECTION`을 설정하지 않으면 스캔 노드에는 스캔한 릴레이션의 Var를 생성하라는 요청만 전달됩니다. 이 플래그를 설정하면 스캔 노드는 이러한 Var에 대한 스칼라 표현식을 평가할 수 있어야 합니다.) 선택적인 `custom_paths`는 이 사용자 정의 경로 노드가 사용하는 `Path` 노드의 목록이며, 플래너가 이를 `Plan` 노드로 변환합니다. 아래에 설명하는 것처럼 조인 릴레이션에 대해서도 사용자 정의 경로를 만들 수 있습니다. 이 경우 `custom_restrictinfo`를 사용하여 사용자 정의 경로가 대체하는 조인에 적용할 조인 절의 집합을 저장해야 합니다. 그렇지 않으면 NIL이어야 합니다. `custom_private`는 사용자 정의 경로의 비공개 데이터를 저장하는 데 사용할 수 있습니다. 비공개 데이터는 사용자 정의 경로를 출력하려고 하는 디버깅 루틴이 설계대로 작동하도록 `nodeToString`이 처리할 수 있는 형태로 저장해야 합니다. `methods`는 필요한 사용자 정의 경로 메서드를 구현하는 (보통 정적으로 할당된) 객체를 가리켜야 하며, 이 메서드들은 아래에서 더 자세히 설명합니다.

사용자 정의 스캔 제공자는 조인 경로도 제공할 수 있습니다. 기본 릴레이션과 마찬가지로, 그러한 경로는 자신이 대체하는 조인이 일반적으로 생성했을 것과 같은 출력을 생성해야 합니다. 이를 위해 조인 제공자는 다음 훅을 설정한 다음, 훅 함수 안에서 조인 릴레이션에 대한 `CustomPath` 경로를 만들어야 합니다.

```text
typedef void (*set_join_pathlist_hook_type) (PlannerInfo *root,
                                             RelOptInfo *joinrel,
                                             RelOptInfo *outerrel,
                                             RelOptInfo *innerrel,
                                             JoinType jointype,
                                             JoinPathExtraData *extra);
extern PGDLLIMPORT set_join_pathlist_hook_type set_join_pathlist_hook;
```

이 훅은 같은 조인 릴레이션에 대해 내부 릴레이션과 외부 릴레이션의 조합을 달리하여 반복적으로 호출됩니다. 중복 작업을 최소화하는 것은 훅의 책임입니다.

또한 조인에 적용할 조인 절의 집합은 `extra->restrictlist`로 전달되며, 내부 릴레이션과 외부 릴레이션의 조합에 따라 달라진다는 점에 유의하세요. `joinrel`에 대해 생성된 `CustomPath` 경로에는 그 경로가 사용하는 조인 절의 집합이 들어 있어야 하며, 플래너가 그 경로를 `joinrel`에 대한 최선의 경로로 선택하면 이 집합을 사용하여 `CustomPath` 경로를 플랜으로 변환합니다.

## 60.1.1. 사용자 정의 스캔 경로 콜백 {#CUSTOM-SCAN-PATH-CALLBACKS}

```text
Plan *(*PlanCustomPath) (PlannerInfo *root,
                         RelOptInfo *rel,
                         CustomPath *best_path,
                         List *tlist,
                         List *clauses,
                         List *custom_plans);
```

사용자 정의 경로를 완성된 플랜으로 변환합니다. 반환 값은 일반적으로 `CustomScan` 객체이며, 콜백이 이 객체를 할당하고 초기화해야 합니다. 자세한 내용은 [60.2절](custom-scan-plan.md)을 참고하세요.

```text
List *(*ReparameterizeCustomPathByChild) (PlannerInfo *root,
                                          List *custom_private,
                                          RelOptInfo *child_rel);
```

이 콜백은 주어진 자식 릴레이션 `child_rel`의 최상위 부모로 매개변수화된 경로를 자식 릴레이션으로 매개변수화되도록 변환하는 동안 호출됩니다. 이 콜백은 `CustomPath`의 주어진 `custom_private` 멤버에 저장된 경로를 다시 매개변수화하거나 표현식 노드를 변환하는 데 사용됩니다. 콜백은 필요에 따라 `reparameterize_path_by_child`, `adjust_appendrel_attrs`, `adjust_appendrel_attrs_multilevel`을 사용할 수 있습니다.
