import { useMutation } from "@tanstack/react-query"
import { createRequest } from "@/lib/axios/request"
import type { CreateRequestInput } from "@/lib/axios/request"

export const useCreateRequest = () =>
    useMutation({
        mutationFn: (input: CreateRequestInput) => createRequest(input),
    })
