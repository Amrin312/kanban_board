import React, { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import Columns from './Columns'
import type { Column, ID, Tasks } from '../types'
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext } from '@dnd-kit/sortable'
import { createPortal } from 'react-dom'

const KandbanBoard = () => {
    const [columns, setColumns] = useState<Column[]>([]);
    const columnsId = useMemo(() => columns.map((col)  => col.id), [columns]);
    const [activeColumn, setActiveColumn] = useState<Column | null>(null);
    const [tasks, setTaks] = useState<Tasks[]>([]);

    const sensors = useSensors(
      useSensor(PointerSensor, {
        activationConstraint: {
          distance: 3
        }
      })
    );

    const createNewColumn = () => {
        
        const columnToAdd: Column = {
            id: generateId(),
            title: `Column ${columns.length + 1}`
        }

        console.log(columns);
        
        setColumns([...columns, columnToAdd])
    }

    const updateColumn = (id: ID, title: string) => {

      const newColumn = columns.map(col => {
        if(col.id !== id) return col;

        return {...col, title}
      });

      setColumns(newColumn);
    }

    const deleteColumn = (id: ID) => {

      const finalColums = columns.filter((col) => col.id !== id);

      setColumns(finalColums);
    }

    const generateId = () => {
        return Math.floor(Math.random() * 10001);
    }

    const onDragstart = (event: DragStartEvent) => {
      console.log(`Drag Strted ${event}`);
      if(event.active.data.current?.type === "column"){
        setActiveColumn(event.active.data.current.column);
      }
      return;
    }

    const onDragEnd = (event: DragEndEvent) => {
      const { active, over } = event;

      setActiveColumn(null);

      if (!over) return;

      if (active.id === over.id) return;

      setColumns((columns) => {
          const activeColumnIndex = columns.findIndex(
              col => col.id === active.id
          );

          const overColumnIndex = columns.findIndex(
              col => col.id === over.id
          );

          if (activeColumnIndex === -1 || overColumnIndex === -1) {
              return columns;
          }

          return arrayMove(
              columns,
              activeColumnIndex,
              overColumnIndex
          );
      });
    };

    const createTask = (columnId: ID) => {
      const newTask: Tasks = {
        id: generateId(),
        columnId,
        content: `Tasks - ${tasks.length + 1}`
      }

      setTaks([...tasks, newTask]);
    }

    const deleteTask = (id: ID) => {
      const updatedTasks = tasks.filter(task => task.id !== id);

      setTaks(updatedTasks);
    }

    const updateTask = (id: ID) => {

    }

  return (
    <>
      <div className='m-auto flex min-h-screen w-full items-center justify-center overflow-x-auto  overflow-y-hidden px-40'>
        <DndContext sensors={sensors} onDragStart={onDragstart} onDragEnd={onDragEnd}>

          <div className='m-auto flex gap-4'>

            <div className='flex gap-4'>
              <SortableContext items={columnsId}>
                {
                  columns.map(column => <Columns key={column.id} column={column} updateColumn={updateColumn} deleteColumn={deleteColumn} createTask={createTask}
                    deleteTask={deleteTask}
                    updateTask={updateTask}
                    tasks={tasks.filter(col => col.columnId === column.id)} />)
                }
              </SortableContext>  
            </div>
            
            <button className='h-10 w-[350px] min-w-[350px] cursor-pointer flex items-center justify-center gap-2 rounded-lg bg-mainBackgroundColor border-2 border-columnBackgroundColor ring-rose-500 hover:ring-2 '
            onClick={createNewColumn}
            >
                <Plus />
                Add Column
            </button>

          </div>

          { createPortal(<DragOverlay>
            { activeColumn && <Columns column={activeColumn} deleteColumn={deleteColumn} updateColumn={updateColumn} createTask={createTask} deleteTask={deleteTask} tasks={tasks.filter(task => task.columnId == activeColumn.id)} /> }
          </DragOverlay>, document.body)}

        </DndContext>
      </div>

    </>
  )
}

export default KandbanBoard