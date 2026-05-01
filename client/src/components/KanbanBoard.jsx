import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";

import { PIPELINE_COLUMNS } from "../utils/constants";
import LeadCard from "./LeadCard";

export default function KanbanBoard({ columns, onDragEnd }) {
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid gap-4 xl:grid-cols-6">
        {PIPELINE_COLUMNS.map((column) => (
          <Droppable droppableId={column.id} key={column.id}>
            {(provided, snapshot) => (
              <section
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`panel min-h-[24rem] p-4 transition ${
                  snapshot.isDraggingOver ? "border-brand-400 bg-brand-500/10" : ""
                }`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-xl text-white">{column.title}</h2>
                  <span className="rounded-full bg-white/5 px-2 py-1 text-xs text-slate-300">
                    {columns[column.id]?.length || 0}
                  </span>
                </div>
                <div className="space-y-3">
                  {(columns[column.id] || []).map((lead, index) => (
                    <Draggable key={lead.id} draggableId={String(lead.id)} index={index}>
                      {(dragProvided) => (
                        <div
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          {...dragProvided.dragHandleProps}
                        >
                          <LeadCard lead={lead} />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              </section>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}

