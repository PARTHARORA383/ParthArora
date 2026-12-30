import api from "./instance"
import type { CreateRequestInput, FeatureRequest } from "./types/request"

export type { CreateRequestInput, FeatureRequest }

export const createRequest = async (input: CreateRequestInput) => {
    const res = await api.post<{ data: FeatureRequest }>("/request", input)
    return res.data.data
}
